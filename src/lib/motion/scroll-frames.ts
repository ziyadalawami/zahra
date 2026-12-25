/**
 * One scroll follower for the page (specs/030-home-depth-motion research R3): however many pieces
 * move with the scroll, there is one passive listener, and they run together once per frame. The
 * page's scroll position is only read, never set.
 */
type Follower = () => void;

const followers = new Set<Follower>();
let frame = 0;

function run() {
  frame = 0;
  for (const follower of followers) follower();
}

function schedule() {
  if (frame === 0) frame = requestAnimationFrame(run);
}

/** Runs `follower` in the next frame and after every scroll or resize, until the returned stop. */
export function followScroll(follower: Follower): () => void {
  if (followers.size === 0) {
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
  }
  followers.add(follower);
  schedule();
  return () => {
    followers.delete(follower);
    if (followers.size > 0) return;
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    cancelAnimationFrame(frame);
    frame = 0;
  };
}
