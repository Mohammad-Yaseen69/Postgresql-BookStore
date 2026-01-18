CREATE VIEW books_with_user_info AS
SELECT
    books.id,
    books.title,
    books.author,
    books.book_description,
    books.published_date,
    books.created_at,
    json_build_object(
        'id',
        users.id,
        'username',
        users.username,
        'email',
        users.email,
        'fullName',
        users.fullName
    ) AS uploaded_by
FROM
    books
    LEFT JOIN users ON books.user_id = users.id