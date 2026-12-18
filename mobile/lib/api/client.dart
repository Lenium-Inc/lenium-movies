/// HTTP client for the Stream Vy unified media API.
///
/// Every call is fail-soft at the caller: a network error or a malformed body
/// throws `ApiException`, which screens render as an empty/error state rather
/// than crashing. No secrets live here — the API holds the TMDB key server-side.
library;

import 'dart:convert';

import 'package:http/http.dart' as http;

import '../config.dart';
import '../models.dart';

class ApiException implements Exception {
  final String message;
  const ApiException(this.message);

  @override
  String toString() => message;
}

final http.Client _client = http.Client();

const String _ua =
    'StreamVyMobile/1.0';

Future<Map<String, dynamic>> _getJson(String path,
    {Map<String, String>? query}) async {
  final uri = Uri.parse('$kApiOrigin$path').replace(
    queryParameters: query,
  );
  late http.Response res;
  try {
    res = await _client
        .get(uri, headers: {'Accept': 'application/json', 'User-Agent': _ua})
        .timeout(const Duration(seconds: 25));
  } catch (e) {
    throw ApiException('Unreachable: $e');
  }
  if (res.statusCode < 200 || res.statusCode >= 300) {
    throw ApiException('HTTP ${res.statusCode} for $path');
  }
  try {
    final decoded = jsonDecode(res.body);
    if (decoded is Map<String, dynamic>) return decoded;
    if (decoded is Map) return Map<String, dynamic>.from(decoded);
    throw ApiException('Unexpected body for $path');
  } catch (_) {
    throw ApiException('Non-JSON body for $path');
  }
}

/// `GET /home` — the shelves the home screen renders.
Future<List<Shelf>> fetchHome() async {
  final body = await _getJson('/home');
  final sections = (body['sections'] as List?) ?? const [];
  return sections
      .whereType<Map>()
      .map((e) => Shelf.fromJson(Map<String, dynamic>.from(e)))
      .where((s) => s.items.isNotEmpty)
      .toList();
}

/// `GET /movies`, `/tv-series` or `/animation`.
Future<CatalogPage> fetchCatalog(String kind) async {
  final body = await _getJson('/$kind');
  return CatalogPage.fromJson(body);
}

/// `GET /search?q=`.
Future<CatalogPage> fetchSearch(String query) async {
  final body = await _getJson('/search', query: {'q': query});
  return CatalogPage.fromJson(body);
}

/// `GET /detail/{slug}` merged with `GET /api/enrich?title=&year=&type=`.
Future<TitleDetail> fetchDetail(String handle) async {
  final body = await _getJson('/detail/${Uri.encodeComponent(handle)}');
  final data = body['data'];
  if (data is! Map) throw const ApiException('Detail payload has no subject');
  final subject = data['subject'];
  if (subject is! Map) throw const ApiException('Detail payload has no subject');
  final s = Map<String, dynamic>.from(subject);

  final subjectType = (s['subjectType'] as num?)?.toInt() ?? 1;
  final mediaType = subjectType == 2 ? 'tv' : 'movie';
  final title = (s['title'] ?? '') as String? ?? '';
  final releaseDate = s['releaseDate'] as String?;
  final year = (releaseDate ?? '').isNotEmpty
      ? (releaseDate ?? '').substring(0, 4)
      : '';

  final cover = s['cover'];
  String? coverUrl;
  if (cover is Map && cover['url'] is String) coverUrl = cover['url'] as String;
  if (coverUrl == null && s['cover'] is String) coverUrl = s['cover'] as String;

  final stills = s['stills'];
  String? backdropUrl;
  if (stills is Map && stills['url'] is String) {
    backdropUrl = stills['url'] as String;
  } else if (stills is String && stills.isNotEmpty) {
    backdropUrl = stills;
  }

  // TMDB enrichment fills backdrop/director/cast/runtime/score and the similar
  // wall. A null enrichment degrades to the subject's own fields.
  Enrichment? enrichment;
  if (title.isNotEmpty) {
    try {
      final e = await _getJson('/api/enrich', query: {
        'title': title,
        'type': mediaType,
        if (year.isNotEmpty) 'year': year,
      });
      if (e['enrichment'] is Map) {
        enrichment = Enrichment.fromJson(
            Map<String, dynamic>.from(e['enrichment'] as Map));
      }
    } on ApiException {
      // Enrichment is decoration; the subject fields are enough.
    }
  }

  return TitleDetail(
    subjectId: (s['subjectId'] ?? '').toString(),
    title: title,
    detailPath: (s['detailPath'] ?? handle) as String?,
    mediaType: mediaType,
    season: (s['season'] as num?)?.toInt() ?? 1,
    description: s['description'] as String?,
    releaseDate: releaseDate,
    durationSeconds: (s['duration'] as num?)?.toInt(),
    genre: s['genre'] as String?,
    coverUrl: coverUrl,
    backdropUrl: enrichment?.backdropUrl ?? backdropUrl,
    rating: s['imdbRatingValue']?.toString(),
    director: enrichment?.director,
    cast: enrichment?.cast ?? const [],
    runtimeMinutes: enrichment?.runtime,
    score: enrichment?.score,
    country: enrichment?.country,
    similar: enrichment?.similar ?? const [],
    trailer: enrichment?.trailer,
  );
}

/// `GET /api/discover/home` — TMDB-fed hero wall and shelves.
Future<DiscoverHome> fetchDiscoverHome() async {
  final body = await _getJson('/api/discover/home');
  return DiscoverHome.fromJson(body);
}

/// `GET /api/discover/catalog` — filtered TMDB feed (type, sort, genre, year).
Future<CatalogPage> fetchDiscoverCatalog({
  required String type,
  String sort = 'trending',
  String genre = '',
  String year = '',
  int page = 1,
}) async {
  final body = await _getJson('/api/discover/catalog', query: {
    'type': type,
    'sort': sort,
    'page': '$page',
    if (genre.isNotEmpty) 'genre': genre,
    if (year.isNotEmpty) 'year': year,
  });
  return CatalogPage.fromJson(body);
}

/// `GET /api/discover/search` — TMDB multi-search.
Future<CatalogPage> fetchDiscoverSearch(String query, {int page = 1}) async {
  final body = await _getJson('/api/discover/search', query: {
    'q': query,
    'page': '$page',
  });
  return CatalogPage.fromJson(body);
}

/// `GET /api/discover/genres` — genre ids for the filter picker.
Future<List<GenreOption>> fetchDiscoverGenres(String type) async {
  final body = await _getJson('/api/discover/genres', query: {'type': type});
  return ((body['items'] as List?) ?? const [])
      .whereType<Map>()
      .map((e) => GenreOption.fromJson(Map<String, dynamic>.from(e)))
      .toList();
}

/// `GET /api/discover/detail/{type}/{id}` — TMDB metadata, trailer and the
/// MovieBox subject resolved for playback.
Future<TitleDetail> fetchDiscoverDetail(String mediaType, String tmdbId) async {
  final type = mediaType == 'tv' ? 'tv' : 'movie';
  final body = await _getJson('/api/discover/detail/$type/$tmdbId');
  final rawSimilar = body['similar'];
  final similar = (rawSimilar is List ? rawSimilar : const [])
      .whereType<Map>()
      .map((e) => SimilarTitle.fromJson(Map<String, dynamic>.from(e)))
      .toList();
  final rawTrailer = body['trailer'];
  final trailer = rawTrailer is Map
      ? Trailer.fromJson(Map<String, dynamic>.from(rawTrailer))
      : null;
  final rawPlayable = body['playable'];
  final playable = rawPlayable is Map
      ? Playable.fromJson(Map<String, dynamic>.from(rawPlayable))
      : null;
  final year = body['year']?.toString();
  final title = (body['title'] ?? '') as String? ?? '';
  return TitleDetail(
    subjectId: playable?.subjectId ?? '',
    title: title,
    detailPath: playable?.detailPath,
    mediaType: type,
    season: playable?.season ?? (type == 'tv' ? 1 : 0),
    description: body['overview'] as String?,
    releaseDate: year,
    genre: null,
    coverUrl: body['poster_url'] as String?,
    backdropUrl: body['backdrop_url'] as String?,
    rating: body['vote_average']?.toString(),
    director: body['director'] as String?,
    cast: ((body['cast'] as List?) ?? const []).whereType<String>().toList(),
    runtimeMinutes: (body['runtime'] as num?)?.toInt(),
    score: (body['vote_average'] as num?)?.toDouble(),
    country: body['country'] as String?,
    similar: similar,
    tmdbId: (body['tmdb_id'] ?? tmdbId).toString(),
    trailer: trailer,
    playable: playable,
  );
}

/// `GET /api/stream/{subject_id}` — signed MP4 sources plus the headers the
/// media CDN needs (player Referer + browser User-Agent).
Future<StreamInfo> fetchStream({
  required String subjectId,
  required String detailPath,
  required int season,
  required int episode,
}) async {
  final body = await _getJson(
    '/api/stream/${Uri.encodeComponent(subjectId)}',
    query: {
      'detail_path': detailPath,
      'se': '$season',
      'ep': '$episode',
    },
  );
  return StreamInfo.fromJson(body);
}

/// The player domain MovieBox currently serves from, or the hardcoded fallback.
Future<String> resolvePlayerDomain() async {
  try {
    final res = await _client.get(
      Uri.parse(kPlayerDomainUrl),
      headers: {
        'Accept': 'application/json',
        'Referer': 'https://moviebox.ph/',
        'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
                '(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
    ).timeout(const Duration(seconds: 8));
    if (res.statusCode >= 200 && res.statusCode < 300) {
      final body = jsonDecode(res.body);
      final data = body is Map ? body['data'] : null;
      if (data is String && data.startsWith('http')) {
        return data.replaceAll(RegExp(r'/+$'), '');
      }
    }
  } catch (_) {
    // Fall through to the known-good domain.
  }
  return kFallbackPlayerDomain;
}

class Enrichment {
  final String? backdropUrl;
  final String? overview;
  final String? director;
  final List<String> cast;
  final int? runtime;
  final double? score;
  final String? country;
  final List<SimilarTitle> similar;
  final Trailer? trailer;

  const Enrichment({
    this.backdropUrl,
    this.overview,
    this.director,
    this.cast = const [],
    this.runtime,
    this.score,
    this.country,
    this.similar = const [],
    this.trailer,
  });

  factory Enrichment.fromJson(Map<String, dynamic> json) => Enrichment(
        backdropUrl: json['backdrop_url'] as String?,
        overview: json['overview'] as String?,
        director: json['director'] as String?,
        cast: ((json['cast'] as List?) ?? const [])
            .whereType<String>()
            .toList(),
        runtime: (json['runtime'] as num?)?.toInt(),
        score: (json['vote_average'] as num?)?.toDouble(),
        country: json['country'] as String?,
        similar: ((json['similar'] as List?) ?? const [])
            .whereType<Map>()
            .map((e) => SimilarTitle.fromJson(Map<String, dynamic>.from(e)))
            .toList(),
        trailer: json['trailer'] is Map
            ? Trailer.fromJson(
                Map<String, dynamic>.from(json['trailer'] as Map))
            : null,
      );
}
