const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const Users = require("./auth_users.js").Users;
const public_users = express.Router();


public_users.post("/register", (req, res) => {
  let { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  const doesUserExist = users.some(user => user.username === username);

  if (doesUserExist) {
    return res.status(400).json({ message: "Username already exists" });
  }

  const newUser = new Users(username, password);
  users.push(newUser);

  return res.status(201).json({ message: "User registered successfully" });
});

// Get the book list available in the shop
public_users.get('/', function (req, res) {
  const allBooks = JSON.stringify(Object.values(books));
  return res.status(200).json(allBooks);
});

// Get the book list available in the shop using async-await with Axios
public_users.get('/api/books', async (req, res) => {
  try {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const response = await axios.get(`${baseUrl}/`);
    const bookList = JSON.parse(response.data);
    return res.status(200).json(bookList);
  } catch (error) {
    return res.status(500).json({ message: "Error fetching books", error: error.message });
  }
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  let books_by_isbn = books[isbn];
  if (books_by_isbn) {
    const isbn_string_books = JSON.stringify(Object.values(books_by_isbn));

    return res.status(200).json(isbn_string_books);
  } else {
    return res.status(404).json({ message: "Book not found" });
  }
});

// Get book details based on ISBN using async-await with Axios
public_users.get('/api/isbn/:isbn', async (req, res) => {
  try {
    const { isbn } = req.params;
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const response = await axios.get(`${baseUrl}/isbn/${isbn}`);
    const bookDetails = JSON.parse(response.data);
    return res.status(200).json(bookDetails);
  } catch (error) {
    if (error.response) {
      return res.status(error.response.status).json(error.response.data);
    }
    return res.status(500).json({ message: "Error fetching book details", error: error.message });
  }
});

// Get book details based on author
public_users.get('/author/:author', function (req, res) {
  const author = req.params.author;
  let books_by_author = Object.values(books).filter(book => book.author.toLowerCase() === author.toLowerCase());
  const books_by_author_string = JSON.stringify(books_by_author);

  return res.status(200).json(books_by_author_string);
});

// Get book details based on author using async-await with Axios
public_users.get('/api/author/:author', async (req, res) => {
  try {
    const { author } = req.params;
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const response = await axios.get(`${baseUrl}/author/${encodeURIComponent(author)}`);
    const booksByAuthor = JSON.parse(response.data);
    return res.status(200).json(booksByAuthor);
  } catch (error) {
    if (error.response) {
      return res.status(error.response.status).json(error.response.data);
    }
    return res.status(500).json({ message: "Error fetching books by author", error: error.message });
  }
});

// Get all books based on title
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title;
  let book_by_title =
    Object.values(books).filter(book => book.title.toLowerCase() === title.toLowerCase());
  const books_by_title_string = JSON.stringify(book_by_title);

  return res.status(200).json(books_by_title_string);
});

// Get book details based on title using async-await with Axios
public_users.get('/api/title/:title', async (req, res) => {
  try {
    const { title } = req.params;
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const response = await axios.get(`${baseUrl}/title/${encodeURIComponent(title)}`);
    const booksByTitle = JSON.parse(response.data);
    return res.status(200).json(booksByTitle);
  } catch (error) {
    if (error.response) {
      return res.status(error.response.status).json(error.response.data);
    }
    return res.status(500).json({ message: "Error fetching books by title", error: error.message });
  }
});

//  Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];
  if (!book) {
    return res.status(404).json({ message: "Book not found" });
  }
  return res.status(200).json(JSON.stringify(book.reviews));
});

module.exports.general = public_users;
