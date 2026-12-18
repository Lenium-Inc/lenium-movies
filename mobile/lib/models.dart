/// Wire models for the Stream Vy catalogue.
///
/// These mirror the shapes the unified media API answers (the same shapes the
/// web client's `services/streamvy.ts` documents). Every field is optional on
/// read so a title that lacks a rating or artwork degrades instead of throwing.
library;

class MovieCard {
  final String name;
  final String? posterUrl;
  final String? backdropUrl;
  final String? slug;
  final String? subjectId;
  final String? tmdbId;
  final String? mediaType;
  final String? badge;
  final String? rating;
  final String? year;
  final String? overview;

  const MovieCard({
    required this.name,
    this.posterUrl,
    this.backdropUrl,
    this.slug,
    this.subjectId,
    this.tmdbId,
    this.mediaType,
    this.badge,
    this.rating,
    this.year,
    this.overview,
  });

  factory MovieCard.fromJson(Map<String, dynamic> json) => MovieCard(
        name: (json['name'] ?? json['title'] ?? '') as String,
        posterUrl: json['poster_url'] as String?,
        backdropUrl: json['backdrop_url'] as String?,
        slug: json['slug'] as String?,
        subjectId: _string(json['subject_id']),
        tmdbId: _string(json['tmdb_id']),
        mediaType: json['media_type'] as String?,
        badge: json['badge'] as String?,
        rating: _string(json['rating']),
        year: _string(json['year']),
        overview: json['overview'] as String?,
      );

  /// The handle a detail request and the player both accept.
  String get handle => slug ?? subjectId ?? '';

  /// True when this card addresses a TMDB title instead of a MovieBox slug.
  bool get isTmdb => tmdbId != null && tmdbId!.isNotEmpty;

  String get type => mediaType == 'tv' ? 'tv' : 'movie';

  /// Stable identity for My List across TMDB cards and MovieBox slugs.
  String get key {
    if (isTmdb) return 'tmdb:$type:$tmdbId';
    if (handle.isNotEmpty) return 'mb:$handle';
    return 'name:${name.toLowerCase()}:${year ?? ''}';
  }
}

class Shelf {
  final String section;
  final List<MovieCard> items;

  const Shelf({required this.section, required this.items});

  factory Shelf.fromJson(Map<String, dynamic> json) => Shelf(
        section: (json['section'] ?? '') as String,
        items: ((json['items'] as List?) ?? const [])
            .whereType<Map>()
            .map((e) => MovieCard.fromJson(Map<String, dynamic>.from(e)))
            .toList(),
      );
}

/// The TMDB home feed: a hero wall plus shelves of cards.
class DiscoverHome {
  final List<MovieCard> hero;
  final List<Shelf> shelves;

  const DiscoverHome({required this.hero, required this.shelves});

  factory DiscoverHome.fromJson(Map<String, dynamic> json) => DiscoverHome(
        hero: ((json['hero'] as List?) ?? const [])
            .whereType<Map>()
            .map((e) => MovieCard.fromJson(Map<String, dynamic>.from(e)))
            .toList(),
        shelves: ((json['sections'] as List?) ?? const [])
            .whereType<Map>()
            .map((e) => Shelf.fromJson(Map<String, dynamic>.from(e)))
            .where((s) => s.items.isNotEmpty)
            .toList(),
      );
}

class CatalogPage {
  final List<MovieCard> items;
  final int total;

  const CatalogPage({required this.items, required this.total});

  factory CatalogPage.fromJson(Map<String, dynamic> json) => CatalogPage(
        items: ((json['items'] as List?) ?? const [])
            .whereType<Map>()
            .map((e) => MovieCard.fromJson(Map<String, dynamic>.from(e)))
            .toList(),
        total: (json['total'] as num?)?.toInt() ?? 0,
      );
}

class GenreOption {
  final String id;
  final String name;

  const GenreOption({required this.id, required this.name});

  factory GenreOption.fromJson(Map<String, dynamic> json) => GenreOption(
        id: (json['id'] ?? '').toString(),
        name: (json['name'] ?? '') as String,
      );
}

class SimilarTitle {
  final String id;
  final String title;
  final String? posterUrl;
  final String? year;
  final String mediaType;

  const SimilarTitle({
    required this.id,
    required this.title,
    this.posterUrl,
    this.year,
    this.mediaType = 'movie',
  });

  factory SimilarTitle.fromJson(Map<String, dynamic> json) => SimilarTitle(
        id: (json['tmdb_id'] ?? json['providerId'] ?? '').toString(),
        title: (json['title'] ?? '') as String,
        posterUrl: json['poster_url'] as String?,
        year: json['year']?.toString(),
        mediaType: json['media_type'] == 'tv' ? 'tv' : 'movie',
      );
}

class Trailer {
  final String? id;
  final String? title;
  final String? embedUrl;
  final String? thumbUrl;

  const Trailer({this.id, this.title, this.embedUrl, this.thumbUrl});

  factory Trailer.fromJson(Map<String, dynamic> json) => Trailer(
        id: json['id'] as String?,
        title: json['title'] as String?,
        embedUrl: json['embed_url'] as String?,
        thumbUrl: json['thumb_url'] as String?,
      );

  /// The YouTube video key used for the embed/iframe.
  String get youtubeId {
    final direct = id ?? '';
    if (direct.isNotEmpty) return direct;
    final embed = embedUrl ?? '';
    return embed.isEmpty ? '' : embed.split('/').last.split('?').first;
  }
}

class Playable {
  final String subjectId;
  final String detailPath;
  final int season;
  final int episode;

  const Playable({
    required this.subjectId,
    required this.detailPath,
    this.season = 0,
    this.episode = 0,
  });

  factory Playable.fromJson(Map<String, dynamic> json) => Playable(
        subjectId: (json['subject_id'] ?? '').toString(),
        detailPath: (json['detail_path'] ?? '') as String,
        season: (json['season'] as num?)?.toInt() ?? 0,
        episode: (json['episode'] as num?)?.toInt() ?? 0,
      );
}

/// A resolved title: TMDB metadata merged with its MovieBox playable subject.
class TitleDetail {
  final String subjectId;
  final String title;
  final String? detailPath;
  final String mediaType; // 'movie' | 'tv'
  final int season;
  final String? description;
  final String? releaseDate;
  final int? durationSeconds;
  final String? genre;
  final String? coverUrl;
  final String? backdropUrl;
  final String? rating;
  final String? director;
  final List<String> cast;
  final int? runtimeMinutes;
  final double? score;
  final String? country;
  final List<SimilarTitle> similar;
  final String? tmdbId;
  final Trailer? trailer;
  final Playable? playable;

  const TitleDetail({
    required this.subjectId,
    required this.title,
    required this.detailPath,
    required this.mediaType,
    required this.season,
    this.description,
    this.releaseDate,
    this.durationSeconds,
    this.genre,
    this.coverUrl,
    this.backdropUrl,
    this.rating,
    this.director,
    this.cast = const [],
    this.runtimeMinutes,
    this.score,
    this.country,
    this.similar = const [],
    this.tmdbId,
    this.trailer,
    this.playable,
  });

  String get year =>
      (releaseDate ?? '').isEmpty ? '' : (releaseDate ?? '').substring(0, 4);

  /// The MovieBox subject id for a player request, as a numeric string.
  String get playerId => subjectId;

  bool get isTv => mediaType == 'tv';

  /// Whether the Play button has a MovieBox subject to resolve streams for.
  bool get canPlay => subjectId.isNotEmpty;

  String _runtimeLabel() {
    if (runtimeMinutes != null) {
      final h = runtimeMinutes! ~/ 60;
      final m = runtimeMinutes! % 60;
      return '${h}h ${m}m';
    }
    if (durationSeconds != null) {
      final total = durationSeconds! ~/ 60;
      final h = total ~/ 60;
      final m = total % 60;
      return '${h}h ${m}m';
    }
    return '';
  }

  List<String> get metaLine {
    final out = <String>[
      if (year.isNotEmpty) year,
      if (_runtimeLabel().isNotEmpty) _runtimeLabel(),
      if ((genre ?? '').isNotEmpty) (genre ?? '').split(',').first,
      if (score != null) '★ ${score!.toStringAsFixed(1)}',
    ];
    return out;
  }
}

class StreamSource {
  final String resolution;
  final String url;
  final String? format;
  final String? codec;

  const StreamSource({
    required this.resolution,
    required this.url,
    this.format,
    this.codec,
  });

  factory StreamSource.fromJson(Map<String, dynamic> json) => StreamSource(
        resolution: (json['resolution'] ?? 'Auto').toString(),
        url: (json['url'] ?? '') as String,
        format: json['format'] as String?,
        codec: json['codec'] as String?,
      );

  /// Numeric height for sorting/quality labels ("1080p" -> 1080).
  int get height {
    final match = RegExp(r'\d+').firstMatch(resolution);
    return match == null ? 0 : int.tryParse(match.group(0)!) ?? 0;
  }
}

/// The answer of `/api/stream/{subject_id}`: signed sources plus the headers
/// the media CDN requires on every request (player Referer + browser UA).
class StreamInfo {
  final List<StreamSource> sources;
  final Map<String, String> headers;
  final bool hasResource;
  final String? note;

  const StreamInfo({
    required this.sources,
    this.headers = const {},
    this.hasResource = false,
    this.note,
  });

  factory StreamInfo.fromJson(Map<String, dynamic> json) {
    final sources = ((json['sources'] as List?) ?? const [])
        .whereType<Map>()
        .map((e) => StreamSource.fromJson(Map<String, dynamic>.from(e)))
        .where((s) => s.url.isNotEmpty)
        .toList()
      ..sort((a, b) => a.height.compareTo(b.height));
    final headers = <String, String>{};
    final playback = json['playback'];
    if (playback is Map) {
      final raw = playback['headers'];
      if (raw is Map) {
        raw.forEach((key, value) {
          if (value != null) headers[key.toString()] = value.toString();
        });
      }
      if (!headers.containsKey('Referer') && playback['referer'] is String) {
        headers['Referer'] = playback['referer'] as String;
      }
      if (!headers.containsKey('User-Agent') &&
          playback['user_agent'] is String) {
        headers['User-Agent'] = playback['user_agent'] as String;
      }
    }
    return StreamInfo(
      sources: sources,
      headers: headers,
      hasResource: json['has_resource'] == true,
      note: json['note'] as String?,
    );
  }
}

String? _string(dynamic value) {
  if (value == null) return null;
  final s = value.toString().trim();
  return s.isEmpty ? null : s;
}
