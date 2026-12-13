// Vite publica los recursos como archivos independientes y versionados.
const files = import.meta.glob('../assets/*.{jpg,png,glb,wav,mp3}', {
  eager: true,
  query: '?url',
  import: 'default'
})
globalThis.orbitaMedia = Object.fromEntries(Object.entries(files).map(([path, url]) => {
  const filename = path.slice(path.lastIndexOf('/') + 1)
  return [filename.slice(0, filename.lastIndexOf('.')), url]
}))
import('./main.js')
