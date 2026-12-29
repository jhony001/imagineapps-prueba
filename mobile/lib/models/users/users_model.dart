class User {
  String? id;
  String? email;

  User({this.id, this.email});

  factory User.fromJson(Map<String, dynamic> json) =>
      User(id: json['_id'] as String?, email: json['email'] as String?);
}
