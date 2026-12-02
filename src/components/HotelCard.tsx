
import { Link } from "react-router-dom";

import {
  MapPin,
  Star,
  Heart,
  ArrowUpRight,
} from "lucide-react";

import type { Hotel } from "../data/hotels";

interface HotelCardProps {
  hotel: Hotel;
}

function HotelCard({ hotel }: HotelCardProps) {
  return (
    <div className="hotel-card">
      <div className="hotel-image-wrapper">
        <img
          src={hotel.image}
          alt={hotel.name}
          className="hotel-image"
        />

        <span className="featured-badge">Featured</span>

        <button
          className="favorite-btn"
          aria-label="Add to favorites"
          type="button"
        >
          <Heart size={19} />
        </button>
      </div>

      <div className="hotel-content">
        <div className="hotel-heading">
          <h3>{hotel.name}</h3>

          <div className="hotel-rating">
            <Star size={16} fill="currentColor" />
            <span>{hotel.rating}</span>
          </div>
        </div>

        <p className="hotel-location">
          <MapPin size={16} />
          {hotel.location}
        </p>

        <p className="hotel-description">
          {hotel.description}
        </p>

        <div className="hotel-card-footer">
          <div className="hotel-price">
            <strong>Rs. {hotel.price.toLocaleString()}</strong>
            <span>/ night</span>
          </div>

          <Link
            to={`/hotels/${hotel.id}`}
            className="view-hotel-btn"
          >
            View Details
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default HotelCard;
