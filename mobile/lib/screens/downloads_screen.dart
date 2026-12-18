import 'package:flutter/material.dart';

import '../models.dart';
import '../store.dart';
import '../theme.dart';
import '../widgets.dart';

/// The saved/offline list. Backed by the same in-memory store Vyteenda writes
/// to, so a title swiped right appears here. Real on-device downloads (the
/// media relay + platform download manager) are a follow-up.
class DownloadsScreen extends StatefulWidget {
  const DownloadsScreen({super.key});

  @override
  State<DownloadsScreen> createState() => _DownloadsScreenState();
}

class _DownloadsScreenState extends State<DownloadsScreen> {
  final _store = SavedStore.instance;

  void _open(MovieCard card) => openTitle(context, card);

  @override
  Widget build(BuildContext context) {
    final items = _store.saved;

    return Scaffold(
      appBar: AppBar(title: const Text('Downloads')),
      body: items.isEmpty
          ? const ErrorState(
              message: 'Nothing saved yet. Swipe right in Vyteenda, or open a '
                  'title and add it to your list.',
            )
          : ListView.builder(
              padding: const EdgeInsets.symmetric(vertical: 12),
              itemCount: items.length,
              itemBuilder: (context, i) {
                final card = items[i];
                return ListTile(
                  contentPadding:
                      const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                  leading: SizedBox(
                    width: 44,
                    height: 66,
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(6),
                      child: card.posterUrl != null &&
                              card.posterUrl!.isNotEmpty
                          ? Image.network(
                              card.posterUrl!,
                              fit: BoxFit.cover,
                              errorBuilder: (_, _, _) =>
                                  const ColoredBox(color: SvColors.surface),
                            )
                          : const ColoredBox(color: SvColors.surface),
                    ),
                  ),
                  title: Text(card.name,
                      maxLines: 1, overflow: TextOverflow.ellipsis),
                  subtitle: card.year != null ? Text(card.year!) : null,
                  trailing: IconButton(
                    icon: const Icon(Icons.delete_outline,
                        color: SvColors.muted),
                    onPressed: () => setState(() => _store.remove(card)),
                  ),
                  onTap: () => _open(card),
                );
              },
            ),
    );
  }
}
