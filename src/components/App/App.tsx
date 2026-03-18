import css from "./App.module.css";

import toast, { Toaster } from "react-hot-toast";
import ReactPaginate from "../CustomPaginate";

import ErrorMessage from "../ErrorMessage/ErrorMessage";
import Loader from "../Loader/Loader";
import MovieGrid from "../MovieGrid/MovieGrid";
import MovieModal from "../MovieModal/MovieModal";
import SearchBar from "../SearchBar/SearchBar";

import { fetchMovies } from "../../services/movieService";
import type { FetchMoviesResponse } from "../../services/movieService";
import type { Movie } from "../../types/movie";
import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";

import { useEffect } from "react";

export default function App() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["movies", query, page],
    queryFn: (): Promise<FetchMoviesResponse> => fetchMovies(query, page),
    enabled: !!query,
    placeholderData: keepPreviousData,
  });
  const handleSearch = (newQuery: string) => {
    setQuery(newQuery);
    setPage(1);
  };
  const movies: Movie[] = data?.results ?? [];
  const totalPages: number = data?.total_pages ?? 0;
  useEffect(() => {
    if (query && data && data.results.length === 0) {
      toast.error("No movies found for your request.");
    }
  }, [data, query]);

  return (
    <div className={css.App}>
      <SearchBar onSubmit={handleSearch} />
      {isLoading && <Loader />}
      {isError && <ErrorMessage />}
      {movies.length > 0 && (
        <>
          <MovieGrid movies={movies} onSelect={setSelectedMovie} />
          {totalPages > 1 && (
            <ReactPaginate
              pageCount={totalPages}
              pageRangeDisplayed={5}
              marginPagesDisplayed={1}
              onPageChange={({ selected }) => setPage(selected + 1)}
              forcePage={page - 1}
              containerClassName={css.pagination}
              activeClassName={css.active}
              nextLabel="→"
              previousLabel="←"
            />
          )}
        </>
      )}
      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
        />
      )}
      <Toaster position="top-right" />
    </div>
  );
}
