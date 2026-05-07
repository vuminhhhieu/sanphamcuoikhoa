import React from "react";

export default function MovieCard({ movie, onSelect }) {
  return (
    <div className="card" onClick={() => onSelect(movie)}>
      <img
        src={movie.image}
        alt={movie.movieName}
        className="card-image"
        onError={(e) => (e.target.src = "/images/placeholder.png")}
      />

      <div className="card-info">
        <p className="episode">{movie.episode}</p>

        <h4 className="title">{movie.movieName}</h4>

        <p className="price">Giá vé: {movie.price?.toLocaleString("vi-VN")} đ</p>
      </div>
    </div>
  );
}
