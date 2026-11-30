export const capitalize = (text) =>
  text ? text.charAt(0).toUpperCase() + text.slice(1) : ''

export const getIdFromUrl = (url) => Number(url.split('/').filter(Boolean).pop())