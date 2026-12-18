/// In-memory "My List" store shared by Vyteenda (likes) and Downloads.
///
/// A process-lifetime store, not persisted: persistence (shared_preferences or
/// sqlite) is a follow-up. Kept as a singleton so every screen sees one list.
library;

import 'models.dart';

class SavedStore {
  SavedStore._();
  static final SavedStore instance = SavedStore._();

  final List<MovieCard> _saved = [];

  List<MovieCard> get saved => List.unmodifiable(_saved);

  void add(MovieCard card) {
    if (card.key.isEmpty) return;
    if (_saved.any((e) => e.key == card.key)) return;
    _saved.insert(0, card);
  }

  void remove(MovieCard card) {
    _saved.removeWhere((e) => e.key == card.key);
  }

  bool contains(MovieCard card) => _saved.any((e) => e.key == card.key);

  void toggle(MovieCard card) {
    contains(card) ? remove(card) : add(card);
  }
}
