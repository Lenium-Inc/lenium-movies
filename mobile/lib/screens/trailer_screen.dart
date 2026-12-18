import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:webview_flutter/webview_flutter.dart';

import '../models.dart';
import '../theme.dart';
import 'trailer_web_stub.dart'
    if (dart.library.js_interop) 'trailer_web.dart';

/// Plays a TMDB trailer: YouTube's privacy-enhanced embed in a WebView on
/// Android/iOS and in an HTML iframe on the web build.
class TrailerScreen extends StatefulWidget {
  final Trailer trailer;

  const TrailerScreen({super.key, required this.trailer});

  @override
  State<TrailerScreen> createState() => _TrailerScreenState();
}

class _TrailerScreenState extends State<TrailerScreen> {
  WebViewController? _controller;

  @override
  void initState() {
    super.initState();
    if (!kIsWeb) {
      final id = widget.trailer.youtubeId;
      _controller = WebViewController()
        ..setJavaScriptMode(JavaScriptMode.unrestricted)
        ..setBackgroundColor(Colors.black)
        ..loadRequest(
          Uri.parse(
            'https://www.youtube-nocookie.com/embed/$id?playsinline=1&rel=0',
          ),
        );
    }
  }

  Future<void> _openExternal() async {
    final id = widget.trailer.youtubeId;
    if (id.isEmpty) return;
    try {
      await launchUrl(
        Uri.parse('https://www.youtube.com/watch?v=$id'),
        mode: LaunchMode.externalApplication,
      );
    } catch (_) {
      // Nothing else to try; the in-app embed remains available.
    }
  }

  @override
  Widget build(BuildContext context) {
    final id = widget.trailer.youtubeId;
    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(
        backgroundColor: Colors.black,
        foregroundColor: SvColors.text,
        title: Text(
          widget.trailer.title ?? 'Trailer',
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
        ),
        actions: [
          IconButton(
            tooltip: 'Open in YouTube',
            onPressed: _openExternal,
            icon: const Icon(Icons.open_in_new, size: 20),
          ),
        ],
      ),
      body: Center(
        child: AspectRatio(
          aspectRatio: 16 / 9,
          child: kIsWeb
              ? buildTrailerEmbed(
                  id,
                  src: 'https://www.youtube-nocookie.com/embed/$id'
                      '?autoplay=1&playsinline=1&rel=0',
                )
              : WebViewWidget(controller: _controller!),
        ),
      ),
    );
  }
}
