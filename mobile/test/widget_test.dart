import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:streamvy_mobile/models.dart';
import 'package:streamvy_mobile/theme.dart';

void main() {
  test('MovieCard parses the wire shape and derives its handle', () {
    final card = MovieCard.fromJson(const {
      'name': 'Fight Club',
      'poster_url': 'https://cdn.example/p.jpg',
      'slug': 'fight-club-abc',
      'subject_id': '123456789012345',
      'rating': '8.8',
      'year': '1999',
    });
    expect(card.name, 'Fight Club');
    expect(card.handle, 'fight-club-abc');
    expect(card.year, '1999');
  });

  test('Shelf skips non-map items', () {
    final shelf = Shelf.fromJson(const {
      'section': 'Featured',
      'items': [
        {'name': 'A'},
        'garbage',
        {'name': 'B'},
      ],
    });
    expect(shelf.items.length, 2);
  });

  test('theme resolves to a dark Material3 theme', () {
    final theme = buildTheme();
    expect(theme.brightness, Brightness.dark);
  });
}
