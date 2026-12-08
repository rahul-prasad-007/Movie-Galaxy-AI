/**
 * Fixed fullscreen cosmic backdrop: layered nebula gradients + drifting star tiles.
 * Animation is CSS-only (transform / opacity / background-position) for compositor-friendly performance.
 */
export default function GalaxyBackground() {
  return (
    <div className="galaxy-bg" aria-hidden>
      <div className="galaxy-bg__base" />
      <div className="galaxy-bg__glow galaxy-bg__glow--cyan" />
      <div className="galaxy-bg__glow galaxy-bg__glow--violet" />
      <div className="galaxy-bg__aurora" />
      <div className="galaxy-bg__stars galaxy-bg__stars--far" />
      <div className="galaxy-bg__stars galaxy-bg__stars--mid" />
      <div className="galaxy-bg__stars galaxy-bg__stars--near" />
      <div className="galaxy-bg__vignette" />
    </div>
  )
}
