/// The Stream Vy palette, mirroring `client/src/design/design.css`.
///
/// ground #0A0A0B · text #F2EFE9 · muted #9B958C · accent #FF4D2E
/// surface #222124 · hairline #1E1D20 · outline #5A565D · knob #3A363D
library;

import 'package:flutter/material.dart';

abstract final class SvColors {
  static const Color ground = Color(0xFF0A0A0B);
  static const Color text = Color(0xFFF2EFE9);
  static const Color muted = Color(0xFF9B958C);
  static const Color accent = Color(0xFFFF4D2E);
  static const Color surface = Color(0xFF222124);
  static const Color hairline = Color(0xFF1E1D20);
  static const Color outline = Color(0xFF5A565D);
  static const Color knob = Color(0xFF3A363D);
}

ThemeData buildTheme() {
  final base = ThemeData(
    useMaterial3: true,
    brightness: Brightness.dark,
    scaffoldBackgroundColor: SvColors.ground,
    colorScheme: const ColorScheme.dark(
      primary: SvColors.accent,
      onPrimary: SvColors.ground,
      surface: SvColors.ground,
      onSurface: SvColors.text,
      secondary: SvColors.surface,
      onSecondary: SvColors.text,
      outline: SvColors.hairline,
    ),
    splashFactory: NoSplash.splashFactory,
  );

  return base.copyWith(
    textTheme: base.textTheme.apply(
      bodyColor: SvColors.text,
      displayColor: SvColors.text,
    ),
    appBarTheme: const AppBarTheme(
      backgroundColor: SvColors.ground,
      foregroundColor: SvColors.text,
      elevation: 0,
      scrolledUnderElevation: 0,
      surfaceTintColor: Colors.transparent,
    ),
  );
}
