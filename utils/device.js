const IS_MOBILE = (() => {
  const userAgent = navigator.userAgent || ''
  const hasCoarseTouch = navigator.maxTouchPoints > 0 &&
    window.matchMedia &&
    window.matchMedia('(pointer: coarse)').matches

  return /Android|iPhone|iPad|iPod|Mobile/i.test(userAgent) || hasCoarseTouch
})()

function configurarTeclado(scene) {
  if (scene.input.keyboard) {
    scene.input.keyboard.enabled = !IS_MOBILE
  }
}
