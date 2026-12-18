/// Shared catalogue widgets (poster cards, section headers, error states).
library;

import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';

import 'models.dart';
import 'screens/title_screen.dart';
import 'theme.dart';

/// Push the title page for a card: TMDB cards open by id/type, MovieBox
/// catalogue cards open by detail slug.
void openTitle(BuildContext context, MovieCard card) {
  if (card.isTmdb) {
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => TitleScreen(tmdbId: card.tmdbId, mediaType: card.type),
      ),
    );
  } else if (card.handle.isNotEmpty) {
    Navigator.of(context).push(
      MaterialPageRoute(builder: (_) => TitleScreen(handle: card.handle)),
    );
  }
}

class PosterCard extends StatelessWidget {
  final MovieCard card;
  final VoidCallback onTap;
  final double titleSize;

  const PosterCard({
    super.key,
    required this.card,
    required this.onTap,
    this.titleSize = 12,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      behavior: HitTestBehavior.opaque,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          AspectRatio(
            aspectRatio: 2 / 3,
            child: ClipRRect(
              borderRadius: BorderRadius.circular(8),
              child: card.posterUrl != null && card.posterUrl!.isNotEmpty
                  ? CachedNetworkImage(
                      imageUrl: card.posterUrl!,
                      fit: BoxFit.cover,
                      placeholder: (_, _) =>
                          const ColoredBox(color: SvColors.surface),
                      errorWidget: (_, _, _) => _fallback(context),
                    )
                  : _fallback(context),
            ),
          ),
          const SizedBox(height: 6),
          Text(
            card.name,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: TextStyle(
              fontSize: titleSize,
              fontWeight: FontWeight.w600,
              height: 1.2,
              color: SvColors.text.withValues(alpha: 0.92),
            ),
          ),
        ],
      ),
    );
  }

  Widget _fallback(BuildContext context) {
    return ColoredBox(
      color: SvColors.surface,
      child: Center(
        child: Text(
          card.name.isNotEmpty ? card.name.substring(0, 1) : '?',
          style: const TextStyle(
            color: SvColors.muted,
            fontSize: 28,
            fontWeight: FontWeight.w800,
          ),
        ),
      ),
    );
  }
}

class SectionHeader extends StatelessWidget {
  final String title;
  const SectionHeader(this.title, {super.key});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 20, 16, 12),
      child: Text(
        title,
        style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w800),
      ),
    );
  }
}

class ShelfList extends StatelessWidget {
  final String title;
  final List<MovieCard> items;
  final void Function(MovieCard) onTap;

  const ShelfList({
    super.key,
    required this.title,
    required this.items,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    if (items.isEmpty) return const SizedBox.shrink();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SectionHeader(title),
        SizedBox(
          height: 206,
          child: ListView.separated(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            scrollDirection: Axis.horizontal,
            itemCount: items.length,
            separatorBuilder: (_, _) => const SizedBox(width: 12),
            itemBuilder: (context, i) => SizedBox(
              width: 124,
              child: PosterCard(card: items[i], onTap: () => onTap(items[i])),
            ),
          ),
        ),
      ],
    );
  }
}

class ErrorState extends StatelessWidget {
  final String message;
  final VoidCallback? onRetry;
  const ErrorState({super.key, required this.message, this.onRetry});

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.cloud_off, color: SvColors.muted, size: 36),
            const SizedBox(height: 12),
            Text(
              message,
              textAlign: TextAlign.center,
              style: const TextStyle(color: SvColors.muted),
            ),
            if (onRetry != null) ...[
              const SizedBox(height: 16),
              OutlinedButton(onPressed: onRetry, child: const Text('Retry')),
            ],
          ],
        ),
      ),
    );
  }
}

class LoadingState extends StatelessWidget {
  const LoadingState({super.key});

  @override
  Widget build(BuildContext context) {
    return const Center(
      child: CircularProgressIndicator(color: SvColors.accent),
    );
  }
}
