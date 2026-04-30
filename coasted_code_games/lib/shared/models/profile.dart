enum UserRole { student, instructor, none }

UserRole roleFromString(String? s) {
  switch (s) {
    case 'student':
      return UserRole.student;
    case 'instructor':
      return UserRole.instructor;
    default:
      return UserRole.none;
  }
}

String roleToString(UserRole r) {
  switch (r) {
    case UserRole.student:
      return 'student';
    case UserRole.instructor:
      return 'instructor';
    case UserRole.none:
      return 'none';
  }
}

class Profile {
  final String id;
  final String email;
  final String displayName;
  final UserRole role;

  const Profile({
    required this.id,
    required this.email,
    required this.displayName,
    required this.role,
  });

  factory Profile.fromMap(Map<String, dynamic> m) => Profile(
        id: m['id'] as String,
        email: m['email'] as String? ?? '',
        displayName: m['display_name'] as String? ?? '',
        role: roleFromString(m['role'] as String?),
      );

  Map<String, dynamic> toInsert() => {
        'id': id,
        'email': email,
        'display_name': displayName,
        'role': roleToString(role),
      };
}
