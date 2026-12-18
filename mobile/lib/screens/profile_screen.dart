import 'package:flutter/material.dart';

import '../theme.dart';

/// Profile / settings. Local-only for now: app info and legal links, no
/// account auth. The account API (`/api/auth/*`) is a follow-up wiring.
class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Profile')),
      body: ListView(
        children: [
          const SizedBox(height: 16),
          Center(
            child: CircleAvatar(
              radius: 36,
              backgroundColor: SvColors.surface,
              child: const Icon(Icons.person, size: 36, color: SvColors.muted),
            ),
          ),
          const SizedBox(height: 12),
          const Center(
            child: Text('Stream Vy',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
          ),
          const SizedBox(height: 24),
          _section('Account'),
          _tile(context, Icons.login, 'Sign in', 'Accounts are not wired yet'),
          _section('App'),
          _tile(context, Icons.info_outline, 'About', 'Stream Vy mobile'),
          _tile(context, Icons.description_outlined, 'Terms of Service', ''),
          _tile(context, Icons.privacy_tip_outlined, 'Privacy Policy', ''),
          _tile(context, Icons.copyright_outlined, 'Copyright & DMCA', ''),
        ],
      ),
    );
  }

  Widget _section(String title) => Padding(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
        child: Text(title,
            style: const TextStyle(
                color: SvColors.muted,
                fontSize: 12,
                fontWeight: FontWeight.w600,
                letterSpacing: 1.2)),
      );

  Widget _tile(BuildContext context, IconData icon, String title, String sub) {
    return ListTile(
      leading: Icon(icon, color: SvColors.muted),
      title: Text(title),
      subtitle: sub.isNotEmpty ? Text(sub) : null,
      trailing: const Icon(Icons.chevron_right, color: SvColors.outline),
      onTap: sub.isNotEmpty
          ? () => ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(content: Text(sub)),
              )
          : null,
    );
  }
}
