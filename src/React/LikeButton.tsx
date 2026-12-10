import { useEffect, useRef, useState } from 'react';
// @ts-ignore -- like-client.js has no declaration file.
import { writeLikeVote } from '../scripts/like-client.js';

const LikeButton = () => {
  const [likes, setLikes] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [triggerAnimation, setTriggerAnimation] = useState(false);
  const [animateLikes, setAnimateLikes] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const isProcessingRef = useRef(false);

  useEffect(() => {
    let isMounted = true;
    let unsubscribe: () => void = () => {};

    const initializeLikeButton = async () => {
      try {
        const [firebase, firestore, authModule] = await Promise.all([
          import('../firebase'),
          import('firebase/firestore'),
          import('firebase/auth'),
        ]);
        const [auth, db] = await Promise.all([firebase.getFirebaseAuth(), firebase.getFirestoreDb()]);
        if (!isMounted) return;

        unsubscribe = firestore.onSnapshot(
          firestore.doc(db, 'likes', 'counter'),
          (snapshot) => {
            const currentLikes = snapshot.data()?.likes;
            if (typeof currentLikes !== 'number' || !Number.isSafeInteger(currentLikes) || currentLikes < 0) {
              console.error('The like counter document is missing or has an invalid count.');
              setErrorMessage('The like counter is currently unavailable.');
              return;
            }

            setLikes(currentLikes);
            setAnimateLikes(true);
            window.setTimeout(() => setAnimateLikes(false), 300);
          },
          (error) => {
            console.error('Unable to load the like counter:', error);
            if (isMounted) setErrorMessage('The like counter could not be loaded.');
          },
        );

        const user = auth.currentUser ?? (await authModule.signInAnonymously(auth)).user;
        const vote = await firestore.getDoc(firestore.doc(db, 'like_votes', user.uid));
        if (isMounted) setIsLiked(vote.exists());
      } catch (error) {
        console.error('Unable to initialize the like button:', error);
        if (isMounted) setErrorMessage('The like counter could not be initialized.');
      }
    };

    void initializeLikeButton();

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const triggerLikeAnimation = () => {
    setTriggerAnimation(true);
    window.setTimeout(() => setTriggerAnimation(false), 300);
  };

  const handleLike = async () => {
    if (isProcessingRef.current) return;

    if (isLiked) {
      triggerLikeAnimation();
      return;
    }

    isProcessingRef.current = true;
    try {
      setIsProcessing(true);
      setErrorMessage('');
      const [firebase, firestore, authModule] = await Promise.all([
        import('../firebase'),
        import('firebase/firestore'),
        import('firebase/auth'),
      ]);
      const [auth, db] = await Promise.all([firebase.getFirebaseAuth(), firebase.getFirestoreDb()]);
      const user = auth.currentUser ?? (await authModule.signInAnonymously(auth)).user;
      const voteRef = firestore.doc(db, 'like_votes', user.uid);
      const existingVote = await firestore.getDoc(voteRef);
      if (existingVote.exists()) {
        setIsLiked(true);
        triggerLikeAnimation();
        return;
      }

      await writeLikeVote(firestore, db, user.uid);
      setIsLiked(true);
      triggerLikeAnimation();
    } catch (error) {
      console.error('Unable to save the like:', error);
      setErrorMessage('Your like could not be saved. Please try again later.');
    } finally {
      isProcessingRef.current = false;
      setIsProcessing(false);
    }
  };

  const borderColorClass = isLiked ? 'border-[var(--sec)]' : 'border-[var(--white-icon)]';
  const svgClasses = `w-6 h-6 transition-all duration-300 ease-in-out ${isLiked ? 'text-[var(--sec)] scale-110' : 'text-[var(--white-icon)] group-hover:text-[var(--white)] group-hover:scale-105'} ${triggerAnimation ? ' animate-scale' : ''}`;

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={handleLike}
        disabled={isProcessing}
        aria-pressed={isLiked}
        aria-label={isLiked ? 'You liked this site' : 'Like this site'}
        className={`group relative w-40 h-10 flex items-center justify-center p-3 rounded-full transition-all duration-300 ease-in-out transform border-2 ${borderColorClass} ${!isLiked ? 'md:hover:border-[var(--white)]' : ''} ${triggerAnimation ? ' animate-scale' : ''}`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={svgClasses}>
          <path d="M16.5 3C19.5376 3 22 5.5 22 9C22 16 14.5 20 12 21.5C9.5 20 2 16 2 9C2 5.5 4.5 3 7.5 3C9.35997 3 11 4 12 5C13 4 14.64 3 16.5 3ZM12.9339 18.6038C13.8155 18.0485 14.61 17.4955 15.3549 16.9029C18.3337 14.533 20 11.9435 20 9C20 6.64076 18.463 5 16.5 5C15.4241 5 14.2593 5.56911 13.4142 6.41421L12 7.82843L10.5858 6.41421C9.74068 5.56911 8.5759 5 7.5 5C5.55906 5 4 6.6565 4 9C4 11.9435 5.66627 14.533 8.64514 16.9029C9.39 17.4955 10.1845 18.0485 11.0661 18.6038C11.3646 18.7919 11.6611 18.9729 12 19.1752C12.3389 18.9729 12.6354 18.7919 12.9339 18.6038Z" />
        </svg>
        <span aria-live="polite" className={`text-sm pl-3 transition-all duration-300 ease-in-out ${animateLikes ? 'animate-scale' : ''} text-[var(--white)]`}>
          {likes} Likes
        </span>
      </button>
      {errorMessage && <p role="alert" className="text-sm text-[var(--white-icon)]">{errorMessage}</p>}
    </div>
  );
};

export default LikeButton;
