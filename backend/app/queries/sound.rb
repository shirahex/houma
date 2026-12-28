# Recognizes the same word written in the two alphabets: "plombier" or "plombi", and "بلومبي".
#
# Darija borrows many French words, and many people write Darija in Latin letters. Both spellings
# become a simple code with one sign for each sound. Arabic does not write the short vowels, so in
# the code of a Latin word each vowel can be missing.
module Sound
  # Shorter words sound like too many others: "fin" and "فين".
  MIN_SOUNDS = 4

  # The code of the Arabic letters. ع and the hamza have no equivalent in French, so they disappear.
  ARABIC      = "اويبپتثجحخدذرزسشصضطظغفڤقكگڭلمنه"
  ARABIC_CODE = "auibbttjhxddrss$sdtdgffkkkklmnh"

  # The groups first: one sound with several letters. $ is the sound of ش and x the sound of خ.
  # The digits are the ones of Darija in Latin letters: 7 is ح, 9 is ق and 5 is خ.
  LATIN_GROUPS = {
    "eau" => "u", "au" => "u", "ou" => "u", "oo" => "u", "eu" => "u", "ai" => "i", "ei" => "i", "ee" => "i", "ea" => "i",
    "ph" => "f", "ch" => "$", "sh" => "$", "kh" => "x", "gh" => "g", "qu" => "k", "x" => "ks", "5" => "x",
    "ce" => "si", "ci" => "si", "cy" => "si", "ge" => "ji", "gi" => "ji", "gy" => "ji"
  }.freeze
  LATIN_GROUP = Regexp.union(LATIN_GROUPS.keys)
  LATIN       = "eoywpzcgq79"
  LATIN_CODE  = "iuiubskkkhk"

  # True for one word in each alphabet with the same sounds. The accents are already removed.
  def self.same?(first, second)
    latin, arabic = [ first, second ].partition { |word| word.match?(/[a-z]/) }
    return false unless latin.one? && arabic.one?

    code = arabic_code(arabic.first)
    code.length >= MIN_SOUNDS && code.match?(/[aui]/) && latin_pattern(latin.first).match?(code)
  end

  def self.arabic_code(word)
    word.sub(/ه\z/, "ا").tr(ARABIC, ARABIC_CODE).delete("^a-z$").squeeze
  end

  # "plombier" becomes /\Aa?blu?mbi?r?a?\z/: French does not always pronounce the last letter, and
  # Darija often adds an "a".
  def self.latin_pattern(word)
    code = word.gsub(LATIN_GROUP, LATIN_GROUPS).tr(LATIN, LATIN_CODE).delete("^a-z$").squeeze
    sounds = code.chars.map.with_index(1) do |sound, position|
      next "[fb]" if sound == "v"

      optional = "aui".include?(sound) || (position == code.length && "rtsd".include?(sound))
      "#{Regexp.escape(sound)}#{"?" if optional}"
    end
    /\Aa?#{sounds.join}a?\z/
  end
end
