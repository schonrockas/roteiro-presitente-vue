export default {
  escapeRegExp: (string: string): string =>  {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // $& significa a string inteira encontrada
  }
}