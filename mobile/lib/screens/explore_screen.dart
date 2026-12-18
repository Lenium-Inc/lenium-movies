import 'package:flutter/material.dart';

import '../api/client.dart';
import '../models.dart';
import '../theme.dart';
import '../widgets.dart';

/// Explore: search across TMDB titles, or browse a filtered TMDB feed
/// (Movies/TV, sort, genre, year) with paged loading.
class ExploreScreen extends StatefulWidget {
  const ExploreScreen({super.key});

  @override
  State<ExploreScreen> createState() => _ExploreScreenState();
}

class _ExploreScreenState extends State<ExploreScreen> {
  static const _sorts = <String, String>{
    'trending': 'Trending',
    'popular': 'Popular',
    'top_rated': 'Top rated',
    'new': 'New',
  };

  final _search = TextEditingController();
  final _scroll = ScrollController();
  final Map<String, List<GenreOption>> _genreCache = {};

  String _query = '';
  String _type = 'movie';
  String _sort = 'trending';
  String _genreId = '';
  String _year = '';

  List<MovieCard> _items = [];
  int _total = 0;
  int _page = 1;
  bool _loading = true;
  bool _loadingMore = false;
  Object? _error;
  int _requestId = 0;

  @override
  void initState() {
    super.initState();
    _scroll.addListener(_onScroll);
    _loadGenresFor(_type);
    _reload();
  }

  @override
  void dispose() {
    _scroll.removeListener(_onScroll);
    _scroll.dispose();
    _search.dispose();
    super.dispose();
  }

  void _onScroll() {
    if (!_scroll.hasClients) return;
    final position = _scroll.position;
    if (position.maxScrollExtent - position.pixels < 420) _loadMore();
  }

  Future<void> _loadGenresFor(String type) async {
    if (_genreCache.containsKey(type)) return;
    try {
      final genres = await fetchDiscoverGenres(type);
      if (!mounted) return;
      setState(() => _genreCache[type] = genres);
    } catch (_) {
      // The genre picker simply stays on "Genre" until the next attempt.
    }
  }

  Future<CatalogPage> _fetchPage(int page) {
    if (_query.isNotEmpty) {
      return fetchDiscoverSearch(_query, page: page);
    }
    return fetchDiscoverCatalog(
      type: _type,
      sort: _sort,
      genre: _genreId,
      year: _year,
      page: page,
    );
  }

  Future<void> _reload() async {
    final requestId = ++_requestId;
    setState(() {
      _loading = true;
      _loadingMore = false;
      _error = null;
      _page = 1;
      _items = [];
      _total = 0;
    });
    try {
      final page = await _fetchPage(1);
      if (!mounted || requestId != _requestId) return;
      setState(() {
        _items = page.items;
        _total = page.total;
        _loading = false;
      });
    } catch (e) {
      if (!mounted || requestId != _requestId) return;
      setState(() {
        _error = e;
        _loading = false;
      });
    }
  }

  Future<void> _loadMore() async {
    if (_loading || _loadingMore) return;
    if (_items.length >= _total) return;
    final requestId = _requestId;
    final nextPage = _page + 1;
    setState(() => _loadingMore = true);
    try {
      final page = await _fetchPage(nextPage);
      if (!mounted || requestId != _requestId) return;
      setState(() {
        _page = nextPage;
        _items = [..._items, ...page.items];
        _total = page.items.isEmpty ? _items.length : page.total;
        _loadingMore = false;
      });
    } catch (_) {
      if (!mounted || requestId != _requestId) return;
      setState(() => _loadingMore = false);
    }
  }

  void _submitSearch(String value) {
    FocusScope.of(context).unfocus();
    setState(() => _query = value.trim());
    _reload();
  }

  void _setType(String type) {
    if (_type == type) return;
    setState(() {
      _type = type;
      _genreId = '';
    });
    _loadGenresFor(type);
    _reload();
  }

  void _setSort(String sort) {
    if (_sort == sort) return;
    setState(() => _sort = sort);
    _reload();
  }

  void _resetFilters() {
    setState(() {
      _sort = 'trending';
      _genreId = '';
      _year = '';
    });
    _reload();
  }

  Future<void> _pickGenre() async {
    await _loadGenresFor(_type);
    if (!mounted) return;
    final genres = _genreCache[_type] ?? const <GenreOption>[];
    final options = <MapEntry<String, String>>[
      const MapEntry('', 'All genres'),
      for (final g in genres) MapEntry(g.id, g.name),
    ];
    final picked = await _pick('Genre', options, _genreId);
    if (picked == null || !mounted) return;
    setState(() => _genreId = picked);
    _reload();
  }

  Future<void> _pickYear() async {
    final now = DateTime.now().year;
    final options = <MapEntry<String, String>>[
      const MapEntry('', 'Any year'),
      for (var y = now; y >= now - 50; y--) MapEntry('$y', '$y'),
    ];
    final picked = await _pick('Release year', options, _year);
    if (picked == null || !mounted) return;
    setState(() => _year = picked);
    _reload();
  }

  Future<String?> _pick(
    String title,
    List<MapEntry<String, String>> options,
    String selected,
  ) {
    return showModalBottomSheet<String>(
      context: context,
      isScrollControlled: true,
      backgroundColor: SvColors.surface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(18)),
      ),
      builder: (ctx) => SafeArea(
        child: ConstrainedBox(
          constraints: BoxConstraints(
            maxHeight: MediaQuery.of(ctx).size.height * 0.62,
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
                child: Text(
                  title,
                  style: const TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w800,
                  ),
                ),
              ),
              Flexible(
                child: ListView.builder(
                  shrinkWrap: true,
                  padding: const EdgeInsets.only(bottom: 12),
                  itemCount: options.length,
                  itemBuilder: (_, i) {
                    final option = options[i];
                    final isSelected = option.key == selected;
                    return ListTile(
                      dense: true,
                      title: Text(
                        option.value,
                        style: TextStyle(
                          fontSize: 14,
                          fontWeight:
                              isSelected ? FontWeight.w800 : FontWeight.w500,
                          color: isSelected ? SvColors.accent : SvColors.text,
                        ),
                      ),
                      trailing: isSelected
                          ? const Icon(Icons.check,
                              color: SvColors.accent, size: 20)
                          : null,
                      onTap: () => Navigator.of(ctx).pop(option.key),
                    );
                  },
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      bottom: false,
      child: Column(
        children: [
          _searchBar(),
          if (_query.isEmpty) _filters(),
          Expanded(child: _body()),
        ],
      ),
    );
  }

  Widget _searchBar() {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
      child: TextField(
        controller: _search,
        onSubmitted: _submitSearch,
        onChanged: (value) {
          if (value.trim().isEmpty && _query.isNotEmpty) {
            setState(() => _query = '');
            _reload();
          }
        },
        textInputAction: TextInputAction.search,
        style: const TextStyle(color: SvColors.text, fontSize: 14),
        decoration: InputDecoration(
          hintText: 'Search movies & shows',
          hintStyle: const TextStyle(color: SvColors.muted, fontSize: 14),
          prefixIcon: const Icon(Icons.search, color: SvColors.muted, size: 20),
          prefixIconConstraints: const BoxConstraints(minWidth: 40),
          suffixIcon: _query.isNotEmpty
              ? IconButton(
                  visualDensity: VisualDensity.compact,
                  icon: const Icon(Icons.close, color: SvColors.muted, size: 18),
                  onPressed: () {
                    _search.clear();
                    setState(() => _query = '');
                    _reload();
                  },
                )
              : null,
          isDense: true,
          contentPadding:
              const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
          filled: true,
          fillColor: SvColors.surface,
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(10),
            borderSide: BorderSide.none,
          ),
        ),
      ),
    );
  }

  Widget _filters() {
    final genres = _genreCache[_type] ?? const <GenreOption>[];
    var genreName = 'Genre';
    if (_genreId.isNotEmpty) {
      genreName = genres
          .firstWhere(
            (g) => g.id == _genreId,
            orElse: () => const GenreOption(id: '', name: 'Genre'),
          )
          .name;
    }
    final isFiltered =
        _sort != 'trending' || _genreId.isNotEmpty || _year.isNotEmpty;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 0, 16, 0),
          child: Row(
            children: [
              _pill('Movies',
                  selected: _type == 'movie', onTap: () => _setType('movie')),
              const SizedBox(width: 8),
              _pill('TV Shows',
                  selected: _type == 'tv', onTap: () => _setType('tv')),
              const Spacer(),
              if (isFiltered)
                GestureDetector(
                  onTap: _resetFilters,
                  behavior: HitTestBehavior.opaque,
                  child: const Padding(
                    padding: EdgeInsets.symmetric(horizontal: 6, vertical: 6),
                    child: Text(
                      'Reset',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w700,
                        color: SvColors.muted,
                      ),
                    ),
                  ),
                ),
            ],
          ),
        ),
        const SizedBox(height: 8),
        SizedBox(
          height: 30,
          child: ListView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 16),
            children: [
              for (final entry in _sorts.entries)
                Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: _pill(
                    entry.value,
                    selected: _sort == entry.key,
                    onTap: () => _setSort(entry.key),
                  ),
                ),
              _pill(
                genreName,
                selected: _genreId.isNotEmpty,
                onTap: _pickGenre,
                trailing: Icons.expand_more,
              ),
              const SizedBox(width: 8),
              _pill(
                _year.isEmpty ? 'Year' : _year,
                selected: _year.isNotEmpty,
                onTap: _pickYear,
                trailing: Icons.expand_more,
              ),
            ],
          ),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 2),
          child: Text(
            _query.isEmpty
                ? '${_sorts[_sort] ?? 'Trending'} • ${_type == 'tv' ? 'TV Shows' : 'Movies'}'
                : 'Results for “$_query”',
            style: const TextStyle(
              color: SvColors.muted,
              fontSize: 11.5,
              fontWeight: FontWeight.w600,
              letterSpacing: 0.3,
            ),
          ),
        ),
      ],
    );
  }

  Widget _pill(
    String label, {
    required bool selected,
    required VoidCallback onTap,
    IconData? trailing,
  }) {
    return GestureDetector(
      onTap: onTap,
      behavior: HitTestBehavior.opaque,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        decoration: BoxDecoration(
          color: selected ? SvColors.accent : SvColors.surface,
          borderRadius: BorderRadius.circular(999),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              label,
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w700,
                height: 1.2,
                color: selected ? SvColors.ground : SvColors.text,
              ),
            ),
            if (trailing != null) ...[
              const SizedBox(width: 2),
              Icon(
                trailing,
                size: 14,
                color: selected ? SvColors.ground : SvColors.muted,
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _body() {
    if (_loading) return const LoadingState();
    if (_error != null) {
      return ErrorState(message: 'Could not load titles.', onRetry: _reload);
    }
    if (_items.isEmpty) {
      return ErrorState(
        message: _query.isEmpty
            ? 'No titles found for these filters.'
            : 'No results for “$_query”.',
      );
    }
    return Stack(
      children: [
        GridView.builder(
          controller: _scroll,
          padding: const EdgeInsets.fromLTRB(16, 8, 16, 96),
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 3,
            mainAxisSpacing: 16,
            crossAxisSpacing: 10,
            childAspectRatio: 0.57,
          ),
          itemCount: _items.length,
          itemBuilder: (context, i) {
            final card = _items[i];
            return PosterCard(
              card: card,
              titleSize: 11.5,
              onTap: () => openTitle(context, card),
            );
          },
        ),
        if (_loadingMore)
          const Positioned(
            left: 0,
            right: 0,
            bottom: 14,
            child: Center(
              child: SizedBox(
                width: 22,
                height: 22,
                child: CircularProgressIndicator(
                  strokeWidth: 2.5,
                  color: SvColors.accent,
                ),
              ),
            ),
          ),
      ],
    );
  }
}
