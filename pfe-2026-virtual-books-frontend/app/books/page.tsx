"use client";

import { BOOKS_1ERE_ANNEE } from "@/data/1ere/books";
import BookCard from "@/components/BookCard";
import { redirect } from "next/navigation";

export default function BooksPage() {
  redirect("/grade1/books");
}