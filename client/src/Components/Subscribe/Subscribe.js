import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Subscribe.css';
import { loadStripe } from '@stripe/stripe-js';
import { jwtDecode } from 'jwt-decode';


const stripePromise = loadStripe('pk_test_51RM3RoIoOh77DU0G10g8sl5KfjxaPxlOKmqns7xxOgwtspVt7xkTK8BqbNCGLitf9rLdexb50tzWCuhbWdgAmP1C00KdrpV6Ye');

const Subscribe = () => {
  const navigate = useNavigate();
  const [remainingPosts, setRemainingPosts] = useState(null);
  const [hasFreePost, setHasFreePost] = useState(false);
  const [requiresPayment, setRequiresPayment] = useState(false);

  useEffect(() => {
    const fetchUserDetails = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;

      const freePostAvailable = localStorage.getItem('freePost') === 'true';
      setHasFreePost(freePostAvailable);

      try {
        const decoded = jwtDecode(token);
        const userId = decoded._id;

        const response = await fetch(`http://localhost:3000/admin/get-user-by-id/${userId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        const result = await response.json();
        if (response.ok && result.success) {
          const posts = result.data.nbrOfPosts || 0;
          setRemainingPosts(posts);

          const paymentRequired = !freePostAvailable && posts <= 0;
          setRequiresPayment(paymentRequired);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    fetchUserDetails();
  }, []);

  const handleSubscribe = async (priceId) => {
    const token = localStorage.getItem('token');
    const successUrl = window.location.origin + '/add-property';
    const cancelUrl = window.location.origin + '/stripe-cancel';

    try {
      const response = await fetch('http://localhost:3000/subscriptions/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ priceId, successUrl, cancelUrl }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create session');
      }

      const session = await response.json();
      const stripe = await stripePromise;
      const result = await stripe.redirectToCheckout({ sessionId: session.sessionId });

      if (result.error) {
        alert(result.error.message);
        navigate('/subscribe');
      }
    } catch (error) {
      console.error('Error during checkout session creation:', error);
      navigate('/subscribe');
    }
  };

  return (
    <div className="pricing-wrapper">
      <div className="subscribe-intro">
        {remainingPosts === null ? (
          'Loading your subscription info...'
        ) : requiresPayment ? (
          'You have used your free property post. Please subscribe to continue.'
        ) : (
          <>
            You have <strong>{hasFreePost ? '1 Free Post' : `${remainingPosts} post${remainingPosts > 1 ? 's' : ''}`}</strong> remaining.
            <br />
            If you want to add more, please subscribe to a plan below.
          </>
        )}
      </div>

      <div className="pricing-container">
        <div className="pricing-box">
          <h3>Basic Plan</h3>
          <p><span>$10</span> / <span>1 month</span></p>
          <p>Includes <strong>1</strong> property post</p>
          <button onClick={() => handleSubscribe('price_1RM3ymIoOh77DU0Goo1vzpl5')}>Subscribe</button>
        </div>
        <div className="pricing-box">
          <h3>Standard Plan</h3>
          <p><span>$20</span> / <span>1 month</span></p>
          <p>Includes <strong>2</strong> property posts</p>
          <button onClick={() => handleSubscribe('price_1RM3zZIoOh77DU0GXA4c72jJ')}>Subscribe</button>
        </div>
        <div className="pricing-box">
          <h3>Premium Plan</h3>
          <p><span>$40</span> / <span>1 month</span></p>
          <p>Includes <strong>5</strong> property posts</p>
          <button onClick={() => handleSubscribe('price_1RM40MIoOh77DU0GOCQn8my4')}>Subscribe</button>
        </div>
      </div>
    </div>
  );
};

export default Subscribe;
