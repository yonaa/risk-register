/** "English|Indonesia" to { en, id }; a text without a bar is used for both. */
export const bilingual = (text: string) => {
  const [english, indonesian] = text.split('|')

  return { en: english, id: indonesian ?? english }
}
