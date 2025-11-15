
import React from 'react';

const BookingModal = ({ opened, setOpened, propertyId, email }) => {
  if (!opened) return null;

  return (
    <div className="modal">
      <h2>Booking for Property ID: {propertyId}</h2>
      <button onClick={() => setOpened(false)}>Close</button>
    </div>
  );
};

export default BookingModal;
