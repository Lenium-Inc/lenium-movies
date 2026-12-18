import 'dart:async';

import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:video_player/video_player.dart';

import '../api/client.dart';
import '../config.dart';
import '../models.dart';
import '../theme.dart';

/// The player. Resolves the signed MP4 sources from `/api/stream`, then plays
/// them with a native video controller (ExoPlayer on Android) carrying the
/// headers the CDN requires (player Referer + browser User-Agent).
///
/// It opens in the small portrait player: a 16:9 video box at the top with the
/// title, quality chips and a hint below. The fullscreen button rotates the
/// app to landscape and lets the video fill the phone screen.
class PlayerScreen extends StatefulWidget {
  final String subjectId;
  final String detailPath;
  final String mediaType; // 'movie' | 'tv'
  final int season;
  final int episode;
  final String title;

  const PlayerScreen({
    super.key,
    required this.subjectId,
    required this.detailPath,
    required this.mediaType,
    required this.season,
    required this.episode,
    this.title = '',
  });

  @override
  State<PlayerScreen> createState() => _PlayerScreenState();
}

class _PlayerScreenState extends State<PlayerScreen> {
  VideoPlayerController? _controller;
  StreamInfo? _info;
  int _qualityIndex = 0;
  bool _loading = true;
  bool _initialized = false;
  String? _error;
  bool _fullscreen = false;
  bool _showControls = true;
  Timer? _hideTimer;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _hideTimer?.cancel();
    final controller = _controller;
    _controller = null;
    controller?.removeListener(_onTick);
    controller?.dispose();
    SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
    SystemChrome.setPreferredOrientations([DeviceOrientation.portraitUp]);
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    final isTv = widget.mediaType == 'tv';
    try {
      final info = await fetchStream(
        subjectId: widget.subjectId,
        detailPath: widget.detailPath,
        season: isTv ? widget.season : 0,
        episode: isTv ? widget.episode : 0,
      );
      if (!mounted) return;
      if (info.sources.isEmpty) {
        setState(() {
          _loading = false;
          _error = info.note ?? 'No stream found for this title.';
        });
        return;
      }
      await _start(info, _defaultQuality(info.sources));
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _error = 'Could not load the stream. Check your connection and retry.';
      });
    }
  }

  int _defaultQuality(List<StreamSource> sources) {
    for (final height in const [1080, 720, 480, 360]) {
      final index = sources.indexWhere((s) => s.height == height);
      if (index >= 0) return index;
    }
    return sources.length - 1;
  }

  Future<void> _start(StreamInfo info, int index, {Duration? resumeAt}) async {
    final old = _controller;
    if (old != null) {
      old.removeListener(_onTick);
      _controller = null;
      old.dispose().catchError((_) {});
    }
    _hideTimer?.cancel();
    final source = info.sources[index];
    // Browsers cannot attach the player Referer/UA to a <video> request, so
    // the web build plays through the API's media relay instead.
    final url = kIsWeb
        ? '$kApiOrigin/api/proxy/stream?url=${Uri.encodeComponent(source.url)}'
        : source.url;
    final controller = VideoPlayerController.networkUrl(
      Uri.parse(url),
      httpHeaders: kIsWeb ? const {} : info.headers,
    );
    _controller = controller;
    setState(() {
      _info = info;
      _qualityIndex = index;
      _loading = true;
      _initialized = false;
      _error = null;
      _showControls = true;
    });
    try {
      await controller.initialize();
      if (!mounted || _controller != controller) return;
      if (controller.value.hasError) {
        setState(() {
          _loading = false;
          _error = controller.value.errorDescription ??
              'This quality could not be played. Try another one.';
        });
        return;
      }
      if (resumeAt != null && resumeAt > Duration.zero) {
        await controller.seekTo(resumeAt);
      }
      controller.addListener(_onTick);
      await controller.play();
      if (!mounted || _controller != controller) return;
      setState(() {
        _loading = false;
        _initialized = true;
      });
      _scheduleHide();
    } catch (_) {
      if (!mounted || _controller != controller) return;
      setState(() {
        _loading = false;
        _error =
            'This title could not be played. Check your connection and retry.';
      });
    }
  }

  void _onTick() {
    if (!mounted) return;
    final controller = _controller;
    if (controller == null) return;
    if (controller.value.hasError && _error == null) {
      setState(() {
        _error = controller.value.errorDescription ??
            'Playback stopped unexpectedly. Try another quality.';
      });
      return;
    }
    setState(() {});
  }

  Future<void> _togglePlay() async {
    final controller = _controller;
    if (controller == null || !_initialized) return;
    if (controller.value.isPlaying) {
      await controller.pause();
      _hideTimer?.cancel();
    } else {
      await controller.play();
      _scheduleHide();
    }
    if (mounted) setState(() {});
  }

  Future<void> _toggleMute() async {
    final controller = _controller;
    if (controller == null) return;
    final muted = controller.value.volume <= 0;
    await controller.setVolume(muted ? 1 : 0);
    if (mounted) setState(() {});
  }

  void _scheduleHide() {
    _hideTimer?.cancel();
    _hideTimer = Timer(const Duration(seconds: 3), () {
      if (!mounted) return;
      final controller = _controller;
      if (controller != null && controller.value.isPlaying) {
        setState(() => _showControls = false);
      }
    });
  }

  void _toggleControls() {
    final controller = _controller;
    if (controller == null || !_initialized) return;
    setState(() => _showControls = !_showControls);
    if (_showControls) {
      _scheduleHide();
    } else {
      _hideTimer?.cancel();
    }
  }

  Future<void> _setFullscreen(bool value) async {
    if (_fullscreen == value) return;
    setState(() => _fullscreen = value);
    if (value) {
      await SystemChrome.setPreferredOrientations([
        DeviceOrientation.landscapeLeft,
        DeviceOrientation.landscapeRight,
      ]);
      await SystemChrome.setEnabledSystemUIMode(SystemUiMode.immersiveSticky);
    } else {
      await SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
      await SystemChrome.setPreferredOrientations([
        DeviceOrientation.portraitUp,
      ]);
    }
    if (mounted) {
      setState(() => _showControls = true);
      _scheduleHide();
    }
  }

  Future<void> _switchQuality(int index) async {
    final info = _info;
    if (info == null || index == _qualityIndex) return;
    final position = _controller?.value.position;
    await _start(info, index, resumeAt: position);
  }

  Future<void> _retry() async {
    final info = _info;
    final controller = _controller;
    if (info != null && (controller?.value.hasError ?? false)) {
      await _start(info, _qualityIndex, resumeAt: controller?.value.position);
    } else {
      await _load();
    }
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: !_fullscreen,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop && _fullscreen) _setFullscreen(false);
      },
      child: _fullscreen ? _fullscreenScaffold() : _portraitScaffold(),
    );
  }

  Widget _portraitScaffold() {
    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(
        backgroundColor: Colors.black,
        foregroundColor: SvColors.text,
        title: Text(
          widget.title.isEmpty ? 'Now playing' : widget.title,
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
        ),
      ),
      body: SafeArea(
        top: false,
        child: Column(
          children: [
            AspectRatio(aspectRatio: 16 / 9, child: _videoBox()),
            Expanded(child: _details()),
          ],
        ),
      ),
    );
  }

  Widget _fullscreenScaffold() {
    return Scaffold(
      backgroundColor: Colors.black,
      body: _videoBox(),
    );
  }

  Widget _videoBox() {
    final controller = _controller;
    final initialized =
        _initialized && controller != null && controller.value.isInitialized;
    return Container(
      color: Colors.black,
      child: Stack(
        fit: StackFit.expand,
        children: [
          GestureDetector(
            behavior: HitTestBehavior.opaque,
            onTap: _toggleControls,
            child: Center(
              child: initialized
                  ? AspectRatio(
                      aspectRatio: controller.value.aspectRatio > 0
                          ? controller.value.aspectRatio
                          : 16 / 9,
                      child: VideoPlayer(controller),
                    )
                  : const SizedBox.shrink(),
            ),
          ),
          if (_loading)
            const Center(
              child: CircularProgressIndicator(color: SvColors.accent),
            ),
          if (!_loading && _error != null) _errorOverlay(),
          if (initialized && _error == null) _controlsOverlay(),
        ],
      ),
    );
  }

  Widget _errorOverlay() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.error_outline, color: SvColors.muted, size: 34),
            const SizedBox(height: 10),
            Text(
              _error ?? 'Playback failed.',
              textAlign: TextAlign.center,
              style: const TextStyle(color: SvColors.text, fontSize: 13.5),
            ),
            const SizedBox(height: 12),
            FilledButton.icon(
              onPressed: _retry,
              style: FilledButton.styleFrom(
                backgroundColor: SvColors.accent,
                foregroundColor: SvColors.ground,
              ),
              icon: const Icon(Icons.refresh, size: 18),
              label: const Text('Retry',
                  style: TextStyle(fontWeight: FontWeight.w700)),
            ),
          ],
        ),
      ),
    );
  }

  Widget _controlsOverlay() {
    final controller = _controller!;
    final value = controller.value;
    final visible = _showControls || !value.isPlaying;
    final sources = _info?.sources ?? const <StreamSource>[];
    final current = sources.isNotEmpty && _qualityIndex < sources.length
        ? sources[_qualityIndex].resolution
        : 'Auto';
    return IgnorePointer(
      ignoring: !visible,
      child: AnimatedOpacity(
        opacity: visible ? 1 : 0,
        duration: const Duration(milliseconds: 180),
        child: Container(
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              stops: const [0.0, 0.45, 1.0],
              colors: [
                Colors.black.withValues(alpha: 0.45),
                Colors.transparent,
                Colors.black.withValues(alpha: 0.75),
              ],
            ),
          ),
          child: Column(
            children: [
              const Spacer(),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 8),
                child: VideoProgressIndicator(
                  controller,
                  allowScrubbing: true,
                  padding: const EdgeInsets.symmetric(vertical: 8),
                  colors: const VideoProgressColors(
                    playedColor: SvColors.accent,
                    bufferedColor: Color(0x66FFFFFF),
                    backgroundColor: Color(0x33FFFFFF),
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(4, 0, 4, 2),
                child: Row(
                  children: [
                    IconButton(
                      onPressed: _togglePlay,
                      icon: Icon(
                        value.isPlaying
                            ? Icons.pause_rounded
                            : Icons.play_arrow_rounded,
                        color: Colors.white,
                        size: 30,
                      ),
                    ),
                    Text(
                      '${_clock(value.position)} / ${_clock(value.duration)}',
                      style: const TextStyle(
                        color: Colors.white70,
                        fontSize: 12,
                      ),
                    ),
                    const Spacer(),
                    _qualityButton(sources, current),
                    IconButton(
                      onPressed: _toggleMute,
                      icon: Icon(
                        value.volume <= 0
                            ? Icons.volume_off_rounded
                            : Icons.volume_up_rounded,
                        color: Colors.white,
                        size: 22,
                      ),
                    ),
                    IconButton(
                      onPressed: () => _setFullscreen(!_fullscreen),
                      icon: Icon(
                        _fullscreen
                            ? Icons.fullscreen_exit_rounded
                            : Icons.fullscreen_rounded,
                        color: Colors.white,
                        size: 26,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _qualityButton(List<StreamSource> sources, String current) {
    if (sources.length < 2) return const SizedBox.shrink();
    return PopupMenuButton<int>(
      tooltip: 'Quality',
      initialValue: _qualityIndex,
      onSelected: _switchQuality,
      color: SvColors.surface,
      itemBuilder: (context) => [
        for (var i = 0; i < sources.length; i++)
          PopupMenuItem<int>(
            value: i,
            child: Text(
              sources[i].resolution,
              style: TextStyle(
                fontSize: 13,
                fontWeight:
                    i == _qualityIndex ? FontWeight.w800 : FontWeight.w500,
                color: i == _qualityIndex ? SvColors.accent : SvColors.text,
              ),
            ),
          ),
      ],
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 8),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.high_quality_outlined,
                color: Colors.white, size: 18),
            const SizedBox(width: 4),
            Text(
              current,
              style: const TextStyle(
                color: Colors.white,
                fontSize: 12,
                fontWeight: FontWeight.w700,
              ),
            ),
            const Icon(Icons.arrow_drop_down, color: Colors.white, size: 18),
          ],
        ),
      ),
    );
  }

  Widget _details() {
    final sources = _info?.sources ?? const <StreamSource>[];
    final isTv = widget.mediaType == 'tv';
    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 32),
      children: [
        Text(
          widget.title.isEmpty ? 'Now playing' : widget.title,
          style: const TextStyle(
            fontSize: 20,
            fontWeight: FontWeight.w800,
            height: 1.15,
          ),
        ),
        const SizedBox(height: 4),
        Text(
          isTv
              ? 'TV Series  ·  Season ${widget.season}, Episode ${widget.episode}'
              : 'Movie',
          style: const TextStyle(color: SvColors.muted, fontSize: 13),
        ),
        if (sources.length > 1) ...[
          const SizedBox(height: 20),
          const Text(
            'QUALITY',
            style: TextStyle(
              color: SvColors.muted,
              fontSize: 11,
              fontWeight: FontWeight.w700,
              letterSpacing: 1.3,
            ),
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              for (var i = 0; i < sources.length; i++)
                GestureDetector(
                  onTap: () => _switchQuality(i),
                  behavior: HitTestBehavior.opaque,
                  child: Container(
                    padding: const EdgeInsets.symmetric(
                        horizontal: 14, vertical: 8),
                    decoration: BoxDecoration(
                      color: i == _qualityIndex
                          ? SvColors.accent
                          : SvColors.surface,
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      sources[i].resolution,
                      style: TextStyle(
                        color: i == _qualityIndex
                            ? SvColors.ground
                            : SvColors.text,
                        fontSize: 13,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                ),
            ],
          ),
        ],
        const SizedBox(height: 20),
        Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: SvColors.surface.withValues(alpha: 0.55),
            borderRadius: BorderRadius.circular(10),
          ),
          child: const Row(
            children: [
              Icon(Icons.fullscreen_rounded, color: SvColors.muted, size: 20),
              SizedBox(width: 10),
              Expanded(
                child: Text(
                  'Tap the fullscreen button to switch to the landscape '
                  'phone view.',
                  style: TextStyle(
                    color: SvColors.muted,
                    fontSize: 12.5,
                    height: 1.35,
                  ),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  String _clock(Duration d) {
    final total = d.inSeconds;
    final h = total ~/ 3600;
    final m = (total % 3600) ~/ 60;
    final s = total % 60;
    final mm = m.toString().padLeft(2, '0');
    final ss = s.toString().padLeft(2, '0');
    return h > 0 ? '$h:$mm:$ss' : '$m:$ss';
  }
}
