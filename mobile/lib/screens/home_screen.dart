import 'dart:async';

import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';

import '../api/client.dart';
import '../models.dart';
import '../theme.dart';
import '../widgets.dart';
import 'title_screen.dart';

/// Home: a TMDB-fed hero wall (trending, auto-rotating) on top of shelves of
/// trending / popular / top-rated movies and shows. Tapping a card opens the
/// title page; Play jumps straight into the resolved stream.
class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  late Future<DiscoverHome> _future;
  final PageController _heroController = PageController();
  Timer? _timer;
  int _heroIndex = 0;
  int _heroCount = 0;

  @override
  void initState() {
    super.initState();
    _future = _load();
  }

  Future<DiscoverHome> _load() async {
    final home = await fetchDiscoverHome();
    _heroCount = home.hero.length;
    _startAutoPlay();
    return home;
  }

  void _startAutoPlay() {
    _timer?.cancel();
    if (_heroCount < 2) return;
    _timer = Timer.periodic(const Duration(seconds: 7), (_) {
      if (!mounted || !_heroController.hasClients) return;
      final next = (_heroIndex + 1) % _heroCount;
      _heroController.animateToPage(
        next,
        duration: const Duration(milliseconds: 550),
        curve: Curves.easeOutCubic,
      );
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    _heroController.dispose();
    super.dispose();
  }

  void _retry() {
    setState(() => _future = _load());
  }

  void _open(MovieCard card) => openTitle(context, card);

  void _play(MovieCard card) {
    if (!card.isTmdb) {
      openTitle(context, card);
      return;
    }
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => TitleScreen(
          tmdbId: card.tmdbId,
          mediaType: card.type,
          autoPlay: true,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<DiscoverHome>(
      future: _future,
      builder: (context, snapshot) {
        if (snapshot.connectionState != ConnectionState.done) {
          return const LoadingState();
        }
        if (snapshot.hasError || snapshot.data == null) {
          return ErrorState(
            message: 'Could not load the catalogue.',
            onRetry: _retry,
          );
        }
        final home = snapshot.data!;
        if (home.hero.isEmpty && home.shelves.isEmpty) {
          return ErrorState(message: 'The catalogue is empty.', onRetry: _retry);
        }
        return ListView(
          padding: const EdgeInsets.only(bottom: 96),
          children: [
            if (home.hero.isNotEmpty) _hero(home.hero),
            for (final shelf in home.shelves)
              ShelfList(
                title: shelf.section,
                items: shelf.items,
                onTap: _open,
              ),
          ],
        );
      },
    );
  }

  Widget _hero(List<MovieCard> items) {
    return Column(
      children: [
        SizedBox(
          height: 430,
          child: PageView.builder(
            controller: _heroController,
            itemCount: items.length,
            onPageChanged: (i) => setState(() => _heroIndex = i),
            itemBuilder: (context, i) => _HeroSlide(
              card: items[i],
              onPlay: () => _play(items[i]),
              onMore: () => _open(items[i]),
            ),
          ),
        ),
        if (items.length > 1)
          Padding(
            padding: const EdgeInsets.only(top: 10),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                for (var i = 0; i < items.length; i++)
                  AnimatedContainer(
                    duration: const Duration(milliseconds: 250),
                    margin: const EdgeInsets.symmetric(horizontal: 3),
                    width: i == _heroIndex ? 18 : 6,
                    height: 6,
                    decoration: BoxDecoration(
                      color: i == _heroIndex
                          ? SvColors.accent
                          : SvColors.text.withValues(alpha: 0.22),
                      borderRadius: BorderRadius.circular(3),
                    ),
                  ),
              ],
            ),
          ),
      ],
    );
  }
}

class _HeroSlide extends StatelessWidget {
  final MovieCard card;
  final VoidCallback onPlay;
  final VoidCallback onMore;

  const _HeroSlide({
    required this.card,
    required this.onPlay,
    required this.onMore,
  });

  @override
  Widget build(BuildContext context) {
    final image = card.backdropUrl ?? card.posterUrl;
    final meta = <String>[
      if (card.year != null && card.year!.isNotEmpty) card.year!,
      if (card.rating != null && card.rating!.isNotEmpty) '★ ${card.rating}',
      card.type == 'tv' ? 'TV SERIES' : 'MOVIE',
    ];
    return GestureDetector(
      onTap: onMore,
      child: Stack(
        fit: StackFit.expand,
        children: [
          if (image != null && image.isNotEmpty)
            CachedNetworkImage(
              imageUrl: image,
              fit: BoxFit.cover,
              placeholder: (_, _) => const ColoredBox(color: SvColors.surface),
              errorWidget: (_, _, _) =>
                  const ColoredBox(color: SvColors.surface),
            )
          else
            const ColoredBox(color: SvColors.surface),
          DecoratedBox(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
                stops: const [0.0, 0.32, 0.68, 1.0],
                colors: [
                  SvColors.ground.withValues(alpha: 0.55),
                  Colors.transparent,
                  SvColors.ground.withValues(alpha: 0.72),
                  SvColors.ground,
                ],
              ),
            ),
          ),
          Positioned(
            left: 20,
            right: 20,
            bottom: 14,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: SvColors.accent,
                    borderRadius: BorderRadius.circular(4),
                  ),
                  child: const Text(
                    'TRENDING NOW',
                    style: TextStyle(
                      color: SvColors.ground,
                      fontSize: 10,
                      fontWeight: FontWeight.w800,
                      letterSpacing: 1,
                    ),
                  ),
                ),
                const SizedBox(height: 10),
                Text(
                  card.name,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 28,
                    fontWeight: FontWeight.w800,
                    height: 1.05,
                    shadows: [Shadow(color: Colors.black54, blurRadius: 12)],
                  ),
                ),
                const SizedBox(height: 6),
                if (meta.isNotEmpty)
                  Text(
                    meta.join('  ·  '),
                    style: const TextStyle(
                      color: SvColors.text,
                      fontSize: 12.5,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                if (card.overview != null && card.overview!.isNotEmpty) ...[
                  const SizedBox(height: 8),
                  Text(
                    card.overview!,
                    maxLines: 3,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      color: SvColors.text.withValues(alpha: 0.82),
                      fontSize: 13,
                      height: 1.4,
                    ),
                  ),
                ],
                const SizedBox(height: 14),
                Row(
                  children: [
                    FilledButton.icon(
                      onPressed: onPlay,
                      style: FilledButton.styleFrom(
                        backgroundColor: SvColors.accent,
                        foregroundColor: SvColors.ground,
                        padding: const EdgeInsets.symmetric(
                            horizontal: 20, vertical: 10),
                        minimumSize: const Size(0, 40),
                      ),
                      icon: const Icon(Icons.play_arrow_rounded, size: 22),
                      label: const Text(
                        'Play',
                        style: TextStyle(fontWeight: FontWeight.w800),
                      ),
                    ),
                    const SizedBox(width: 10),
                    OutlinedButton.icon(
                      onPressed: onMore,
                      style: OutlinedButton.styleFrom(
                        foregroundColor: SvColors.text,
                        backgroundColor:
                            SvColors.ground.withValues(alpha: 0.45),
                        side: BorderSide(
                          color: SvColors.text.withValues(alpha: 0.35),
                        ),
                        padding: const EdgeInsets.symmetric(
                            horizontal: 16, vertical: 10),
                        minimumSize: const Size(0, 40),
                      ),
                      icon: const Icon(Icons.info_outline, size: 18),
                      label: const Text(
                        'More info',
                        style: TextStyle(fontWeight: FontWeight.w700),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
