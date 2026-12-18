import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';

import '../api/client.dart';
import '../models.dart';
import '../store.dart';
import '../theme.dart';
import '../widgets.dart';

/// Swipe-to-match discovery: a deck of trending movies and shows. Drag right
/// (or tap the heart) to save, left (or tap the cross) to skip, tap the card
/// for its title page.
class VyteendaScreen extends StatefulWidget {
  const VyteendaScreen({super.key});

  @override
  State<VyteendaScreen> createState() => _VyteendaScreenState();
}

class _VyteendaScreenState extends State<VyteendaScreen>
    with SingleTickerProviderStateMixin {
  List<MovieCard> _deck = [];
  bool _loading = true;
  Object? _error;
  final _store = SavedStore.instance;

  Offset _drag = Offset.zero;
  Offset _settleFrom = Offset.zero;
  late final AnimationController _settle;

  @override
  void initState() {
    super.initState();
    _settle = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 220),
    )..addListener(() {
        setState(() {
          _drag = Offset.lerp(
            _settleFrom,
            Offset.zero,
            Curves.easeOut.transform(_settle.value),
          )!;
        });
      });
    _load();
  }

  @override
  void dispose() {
    _settle.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final results = await Future.wait<CatalogPage>([
        fetchDiscoverCatalog(type: 'movie', sort: 'trending'),
        fetchDiscoverCatalog(type: 'tv', sort: 'trending'),
      ]);
      final deck = <MovieCard>[
        ...results[0].items,
        ...results[1].items,
      ]..shuffle();
      if (!mounted) return;
      setState(() {
        _deck = deck;
        _drag = Offset.zero;
        _loading = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _error = e;
        _loading = false;
      });
    }
  }

  void _onPanStart(DragStartDetails _) {
    _settle.stop();
  }

  void _onPanUpdate(DragUpdateDetails details) {
    setState(() => _drag += details.delta);
  }

  void _onPanEnd(DragEndDetails details) {
    final velocity = details.velocity.pixelsPerSecond.dx;
    if (_drag.dx.abs() > 110 || velocity.abs() > 700) {
      _act(_drag.dx > 0 || velocity > 0);
      return;
    }
    _settleFrom = _drag;
    _settle.forward(from: 0);
  }

  void _act(bool save) {
    if (_deck.isEmpty) return;
    final card = _deck.first;
    if (save) {
      _store.add(card);
      ScaffoldMessenger.of(context)
        ..hideCurrentSnackBar()
        ..showSnackBar(
          SnackBar(
            content: Text('Saved “${card.name}” to Downloads'),
            duration: const Duration(milliseconds: 1200),
            behavior: SnackBarBehavior.floating,
          ),
        );
    }
    _settle.stop();
    setState(() {
      _deck.removeAt(0);
      _drag = Offset.zero;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Vyteenda')),
      body: _loading
          ? const LoadingState()
          : _error != null
              ? ErrorState(message: 'Could not load titles.', onRetry: _load)
              : _deck.isEmpty
                  ? ErrorState(
                      message: 'You are all caught up.',
                      onRetry: _load,
                    )
                  : _deckView(),
    );
  }

  Widget _deckView() {
    final card = _deck.first;
    return Column(
      children: [
        Expanded(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(20, 8, 20, 8),
            child: LayoutBuilder(
              builder: (context, constraints) {
                final height = constraints.maxHeight;
                final width =
                    (height * 2 / 3).clamp(0.0, constraints.maxWidth);
                return Center(
                  child: Stack(
                    alignment: Alignment.center,
                    clipBehavior: Clip.none,
                    children: [
                      if (_deck.length > 2)
                        _underCard(
                          _deck[2],
                          width,
                          height,
                          scale: 0.92,
                          dy: 28,
                          opacity: 0.45,
                        ),
                      if (_deck.length > 1)
                        _underCard(
                          _deck[1],
                          width,
                          height,
                          scale: 0.96,
                          dy: 14,
                          opacity: 0.75,
                        ),
                      _topCard(card, width, height),
                    ],
                  ),
                );
              },
            ),
          ),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(24, 6, 24, 18),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              _actionButton(
                Icons.close_rounded,
                SvColors.surface,
                SvColors.text,
                () => _act(false),
              ),
              const SizedBox(width: 36),
              _actionButton(
                Icons.favorite_rounded,
                SvColors.accent,
                SvColors.ground,
                () => _act(true),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _underCard(
    MovieCard card,
    double width,
    double height, {
    required double scale,
    required double dy,
    required double opacity,
  }) {
    return IgnorePointer(
      child: Opacity(
        opacity: opacity,
        child: Transform.translate(
          offset: Offset(0, dy),
          child: Transform.scale(
            scale: scale,
            child: SizedBox(
              width: width,
              height: height,
              child: ClipRRect(
                borderRadius: BorderRadius.circular(20),
                child: _poster(card),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _topCard(MovieCard card, double width, double height) {
    final angle = (_drag.dx / width) * 0.28;
    final likeOpacity = (_drag.dx / 90).clamp(0.0, 1.0);
    final skipOpacity = (-_drag.dx / 90).clamp(0.0, 1.0);
    return Transform.translate(
      offset: _drag,
      child: Transform.rotate(
        angle: angle,
        child: GestureDetector(
          onPanStart: _onPanStart,
          onPanUpdate: _onPanUpdate,
          onPanEnd: _onPanEnd,
          onTap: () => openTitle(context, card),
          child: SizedBox(
            width: width,
            height: height,
            child: ClipRRect(
              borderRadius: BorderRadius.circular(20),
              child: Stack(
                fit: StackFit.expand,
                children: [
                  _poster(card),
                  DecoratedBox(
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        begin: Alignment.topCenter,
                        end: Alignment.bottomCenter,
                        stops: const [0.0, 0.5, 0.76, 1.0],
                        colors: [
                          Colors.black.withValues(alpha: 0.25),
                          Colors.transparent,
                          Colors.black.withValues(alpha: 0.55),
                          Colors.black.withValues(alpha: 0.92),
                        ],
                      ),
                    ),
                  ),
                  Positioned(
                    top: 14,
                    left: 14,
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: Colors.black.withValues(alpha: 0.55),
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Text(
                        card.type == 'tv' ? 'TV SERIES' : 'MOVIE',
                        style: const TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.w800,
                          letterSpacing: 0.8,
                        ),
                      ),
                    ),
                  ),
                  if (card.rating != null && card.rating!.isNotEmpty)
                    Positioned(
                      top: 14,
                      right: 14,
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 8, vertical: 4),
                        decoration: BoxDecoration(
                          color: Colors.black.withValues(alpha: 0.55),
                          borderRadius: BorderRadius.circular(6),
                        ),
                        child: Text(
                          '★ ${card.rating}',
                          style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ),
                    ),
                  Positioned(
                    top: 64,
                    left: 18,
                    child: Opacity(
                      opacity: likeOpacity,
                      child: Transform.rotate(
                        angle: -0.2,
                        child: _stamp('SAVE', SvColors.accent),
                      ),
                    ),
                  ),
                  Positioned(
                    top: 64,
                    right: 18,
                    child: Opacity(
                      opacity: skipOpacity,
                      child: Transform.rotate(
                        angle: 0.2,
                        child: _stamp('SKIP', SvColors.text),
                      ),
                    ),
                  ),
                  Positioned(
                    left: 16,
                    right: 16,
                    bottom: 16,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          card.name,
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontSize: 22,
                            fontWeight: FontWeight.w800,
                            height: 1.08,
                            shadows: [
                              Shadow(color: Colors.black87, blurRadius: 10),
                            ],
                          ),
                        ),
                        const SizedBox(height: 5),
                        Text(
                          [
                            if (card.year != null && card.year!.isNotEmpty)
                              card.year!,
                            card.type == 'tv' ? 'TV Series' : 'Movie',
                          ].join('  ·  '),
                          style: TextStyle(
                            color: SvColors.text.withValues(alpha: 0.8),
                            fontSize: 12.5,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        if (card.overview != null &&
                            card.overview!.isNotEmpty) ...[
                          const SizedBox(height: 6),
                          Text(
                            card.overview!,
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                            style: TextStyle(
                              color: SvColors.text.withValues(alpha: 0.78),
                              fontSize: 12,
                              height: 1.35,
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _poster(MovieCard card) {
    if (card.posterUrl == null || card.posterUrl!.isEmpty) {
      return const ColoredBox(
        color: SvColors.surface,
        child: Center(
          child: Icon(Icons.movie_outlined, color: SvColors.muted, size: 48),
        ),
      );
    }
    return CachedNetworkImage(
      imageUrl: card.posterUrl!,
      fit: BoxFit.cover,
      placeholder: (_, _) => const ColoredBox(color: SvColors.surface),
      errorWidget: (_, _, _) => ColoredBox(
        color: SvColors.surface,
        child: Center(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Text(
              card.name,
              textAlign: TextAlign.center,
              style: const TextStyle(color: SvColors.muted),
            ),
          ),
        ),
      ),
    );
  }

  Widget _stamp(String text, Color color) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        border: Border.all(color: color, width: 2.5),
        borderRadius: BorderRadius.circular(8),
        color: Colors.black.withValues(alpha: 0.25),
      ),
      child: Text(
        text,
        style: TextStyle(
          color: color,
          fontSize: 20,
          fontWeight: FontWeight.w900,
          letterSpacing: 2,
        ),
      ),
    );
  }

  Widget _actionButton(
    IconData icon,
    Color background,
    Color foreground,
    VoidCallback onTap,
  ) {
    return Material(
      color: background,
      shape: const CircleBorder(),
      elevation: 3,
      shadowColor: Colors.black54,
      child: InkWell(
        customBorder: const CircleBorder(),
        onTap: onTap,
        child: SizedBox(
          width: 64,
          height: 64,
          child: Icon(icon, color: foreground, size: 30),
        ),
      ),
    );
  }
}
