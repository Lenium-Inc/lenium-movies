// Web-only YouTube iframe embed (compiled only for the web build).
import 'dart:ui_web' as ui_web;

import 'package:flutter/widgets.dart';
import 'package:web/web.dart' as web;

final Set<String> _registered = <String>{};

Widget buildTrailerEmbed(String videoId, {required String src}) {
  final viewType = 'sv-trailer-$videoId';
  if (_registered.add(viewType)) {
    ui_web.platformViewRegistry.registerViewFactory(viewType, (int viewId) {
      final iframe = web.HTMLIFrameElement()
        ..src = src
        ..allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
      iframe.allowFullscreen = true;
      iframe.style
        ..setProperty('border', 'none')
        ..setProperty('width', '100%')
        ..setProperty('height', '100%');
      return iframe;
    });
  }
  return HtmlElementView(viewType: viewType);
}
