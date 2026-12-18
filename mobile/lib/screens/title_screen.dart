import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';

import '../api/client.dart';
import '../models.dart';
import '../theme.dart';
import '../widgets.dart';
import 'player_screen.dart';
import 'trailer_screen.dart';

/// The title page. Opens either from a TMDB discovery card (`tmdbId` +
/// `mediaType`, which also resolves the playable MovieBox subject) or from a
/// MovieBox catalogue row (`handle` = detail slug).
class TitleScreen extends StatefulWidget {
  final String? handle;
  final String? tmdbId;
  final String? mediaType;
  final bool autoPlay;

  const TitleScreen({
    super.key,
    this.handle,
    this.tmdbId,
    this.mediaType,
    this.autoPlay = false,
  }) : assert(handle != null || tmdbId != null);

  @override
  State<TitleScreen> createState() => _TitleScreenState();
}

class _TitleScreenState extends State<TitleScreen> {
  late Future<TitleDetail> _future;
  bool _autoPlayed = false;

  @override
  void initState() {
    super.initState();
    _future = _load();
  }

  Future<TitleDetail> _load() async {
    final detail = widget.tmdbId != null && widget.tmdbId!.isNotEmpty
        ? await fetchDiscoverDetail(widget.mediaType ?? 'movie', widget.tmdbId!)
        : await fetchDetail(widget.handle ?? '');
    if (widget.autoPlay && !_autoPlayed && detail.canPlay) {
      _autoPlayed = true;
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) _play(detail);
      });
    }
    return detail;
  }

  void _retry() {
    setState(() => _future = _load());
  }

  void _play(TitleDetail detail) {
    if (!detail.canPlay) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('This title is not available to stream yet.')),
      );
      return;
    }
    final playable = detail.playable;
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => PlayerScreen(
          subjectId: playable != null && playable.subjectId.isNotEmpty
              ? playable.subjectId
              : detail.subjectId,
          detailPath: playable?.detailPath ?? detail.detailPath ?? '',
          mediaType: detail.mediaType,
          season: playable?.season ?? detail.season,
          episode: playable?.episode ?? 1,
          title: detail.title,
        ),
      ),
    );
  }

  void _openTrailer(Trailer trailer) {
    if (trailer.youtubeId.isEmpty) return;
    Navigator.of(context).push(
      MaterialPageRoute(builder: (_) => TrailerScreen(trailer: trailer)),
    );
  }

  void _openSimilar(SimilarTitle item) {
    if (item.id.isEmpty) return;
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => TitleScreen(
          tmdbId: item.id,
          mediaType: item.mediaType,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      extendBodyBehindAppBar: true,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        foregroundColor: SvColors.text,
        leading: const BackButton(),
      ),
      body: FutureBuilder<TitleDetail>(
        future: _future,
        builder: (context, snapshot) {
          if (snapshot.connectionState != ConnectionState.done) {
            return const LoadingState();
          }
          if (snapshot.hasError || snapshot.data == null) {
            return ErrorState(
              message: 'Could not load this title.',
              onRetry: _retry,
            );
          }
          return _body(snapshot.data!);
        },
      ),
    );
  }

  Widget _body(TitleDetail detail) {
    final backdrop = detail.backdropUrl ?? detail.coverUrl;
    final meta = <String>[
      if (detail.year.isNotEmpty) detail.year,
      detail.isTv ? 'TV SERIES' : 'MOVIE',
      if (detail.runtimeMinutes != null) _runtimeLabel(detail.runtimeMinutes!),
      if (detail.score != null) '★ ${detail.score!.toStringAsFixed(1)}',
      if (detail.genre != null && detail.genre!.trim().isNotEmpty)
        detail.genre!.split(',').first.trim(),
    ];
    final trailer = detail.trailer;
    final hasTrailer = trailer != null && trailer.youtubeId.isNotEmpty;

    return ListView(
      padding: const EdgeInsets.only(bottom: 40),
      children: [
        Stack(
          children: [
            AspectRatio(
              aspectRatio: 16 / 9,
              child: backdrop != null && backdrop.isNotEmpty
                  ? CachedNetworkImage(
                      imageUrl: backdrop,
                      fit: BoxFit.cover,
                      placeholder: (_, _) =>
                          const ColoredBox(color: SvColors.surface),
                      errorWidget: (_, _, _) =>
                          const ColoredBox(color: SvColors.surface),
                    )
                  : const ColoredBox(color: SvColors.surface),
            ),
            Positioned.fill(
              child: DecoratedBox(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    stops: const [0.0, 0.55, 1.0],
                    colors: [
                      SvColors.ground.withValues(alpha: 0.35),
                      Colors.transparent,
                      SvColors.ground,
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 0, 16, 0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                detail.title,
                style: const TextStyle(
                  fontSize: 26,
                  fontWeight: FontWeight.w800,
                  height: 1.05,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                meta.join('  ·  '),
                style: const TextStyle(
                  color: SvColors.muted,
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                ),
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  FilledButton.icon(
                    onPressed: detail.canPlay ? () => _play(detail) : null,
                    style: FilledButton.styleFrom(
                      backgroundColor: SvColors.accent,
                      foregroundColor: SvColors.ground,
                      disabledBackgroundColor: SvColors.surface,
                      disabledForegroundColor: SvColors.muted,
                      padding: const EdgeInsets.symmetric(
                          horizontal: 22, vertical: 12),
                    ),
                    icon: const Icon(Icons.play_arrow_rounded, size: 22),
                    label: const Text(
                      'Play',
                      style: TextStyle(fontWeight: FontWeight.w800),
                    ),
                  ),
                  if (hasTrailer) ...[
                    const SizedBox(width: 10),
                    OutlinedButton.icon(
                      onPressed: () => _openTrailer(trailer),
                      style: OutlinedButton.styleFrom(
                        foregroundColor: SvColors.text,
                        side: BorderSide(
                          color: SvColors.text.withValues(alpha: 0.32),
                        ),
                        padding: const EdgeInsets.symmetric(
                            horizontal: 16, vertical: 12),
                      ),
                      icon: const Icon(Icons.movie_outlined, size: 19),
                      label: const Text(
                        'Trailer',
                        style: TextStyle(fontWeight: FontWeight.w700),
                      ),
                    ),
                  ],
                ],
              ),
              if (!detail.canPlay) ...[
                const SizedBox(height: 8),
                const Text(
                  'Stream not available on MovieBox yet.',
                  style: TextStyle(color: SvColors.muted, fontSize: 12.5),
                ),
              ],
              if (detail.description != null &&
                  detail.description!.trim().isNotEmpty) ...[
                const SizedBox(height: 18),
                Text(
                  detail.description!,
                  style: const TextStyle(height: 1.5, fontSize: 14),
                ),
              ],
              if (hasTrailer) ...[
                const SizedBox(height: 20),
                GestureDetector(
                  onTap: () => _openTrailer(trailer),
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(10),
                    child: AspectRatio(
                      aspectRatio: 16 / 9,
                      child: Stack(
                        fit: StackFit.expand,
                        children: [
                          if (trailer.thumbUrl != null &&
                              trailer.thumbUrl!.isNotEmpty)
                            CachedNetworkImage(
                              imageUrl: trailer.thumbUrl!,
                              fit: BoxFit.cover,
                              placeholder: (_, _) =>
                                  const ColoredBox(color: SvColors.surface),
                              errorWidget: (_, _, _) =>
                                  const ColoredBox(color: SvColors.surface),
                            )
                          else
                            const ColoredBox(color: SvColors.surface),
                          const Center(
                            child: Icon(
                              Icons.play_circle_fill,
                              size: 52,
                              color: Colors.white,
                            ),
                          ),
                          Positioned(
                            left: 12,
                            bottom: 10,
                            right: 12,
                            child: Text(
                              trailer.title ?? 'Official Trailer',
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w700,
                                shadows: [
                                  Shadow(color: Colors.black87, blurRadius: 8)
                                ],
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ],
              if (detail.director != null && detail.director!.isNotEmpty) ...[
                const SizedBox(height: 18),
                _kv('DIRECTED BY', detail.director!),
              ],
              if (detail.cast.isNotEmpty) ...[
                const SizedBox(height: 10),
                _kv('STARRING', detail.cast.take(5).join(', ')),
              ],
              if (detail.similar.isNotEmpty) ...[
                const SizedBox(height: 24),
                const Text(
                  'More like this',
                  style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800),
                ),
                const SizedBox(height: 12),
                SizedBox(
                  height: 204,
                  child: ListView.separated(
                    scrollDirection: Axis.horizontal,
                    itemCount: detail.similar.length,
                    separatorBuilder: (_, _) => const SizedBox(width: 12),
                    itemBuilder: (context, i) {
                      final item = detail.similar[i];
                      return SizedBox(
                        width: 112,
                        child: GestureDetector(
                          onTap: () => _openSimilar(item),
                          behavior: HitTestBehavior.opaque,
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              AspectRatio(
                                aspectRatio: 2 / 3,
                                child: ClipRRect(
                                  borderRadius: BorderRadius.circular(8),
                                  child: item.posterUrl != null &&
                                          item.posterUrl!.isNotEmpty
                                      ? CachedNetworkImage(
                                          imageUrl: item.posterUrl!,
                                          fit: BoxFit.cover,
                                          placeholder: (_, _) => const ColoredBox(
                                              color: SvColors.surface),
                                          errorWidget: (_, _, _) =>
                                              const ColoredBox(
                                                  color: SvColors.surface),
                                        )
                                      : const ColoredBox(
                                          color: SvColors.surface),
                                ),
                              ),
                              const SizedBox(height: 6),
                              Text(
                                item.title,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(fontSize: 12),
                              ),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                ),
              ],
            ],
          ),
        ),
      ],
    );
  }

  String _runtimeLabel(int minutes) {
    final h = minutes ~/ 60;
    final m = minutes % 60;
    return h > 0 ? '${h}h ${m}m' : '${m}m';
  }

  Widget _kv(String label, String value) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SizedBox(
          width: 96,
          child: Text(
            label,
            style: const TextStyle(
              color: SvColors.muted,
              fontSize: 11,
              fontWeight: FontWeight.w700,
              letterSpacing: 1.1,
            ),
          ),
        ),
        Expanded(
          child: Text(value, style: const TextStyle(fontSize: 13.5)),
        ),
      ],
    );
  }
}
