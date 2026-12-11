# Parses every theme Liquid file with the Liquid gem (strict mode), the parser Shopify's own is built on.
# Shopify-only tags are registered as stubs so only real syntax errors are reported.
require 'liquid'

class StubTag < Liquid::Tag; end
class StubBlock < Liquid::Block; end
class RawLike < Liquid::Raw; end

%w[section sections render include layout content_for].each { |t| Liquid::Template.register_tag(t, StubTag) unless %w[render include].include?(t) }
%w[form paginate style].each { |t| Liquid::Template.register_tag(t, StubBlock) }
%w[schema javascript stylesheet].each { |t| Liquid::Template.register_tag(t, RawLike) }

theme = ARGV[0] || 'novacare-theme'
bad = 0
files = Dir.glob(File.join(theme, '{layout,sections,snippets,templates,blocks}', '**', '*.liquid'))
files.sort.each do |f|
  src = File.read(f, encoding: 'UTF-8').gsub(/\{%-?\s*render block\s*-?%\}/, '')  # Shopify's app-block form
  begin
    Liquid::Template.parse(src, error_mode: :strict, line_numbers: true)
  rescue Liquid::Error => e
    bad += 1
    puts "#{f.sub(theme + '/', '')}: #{e.message}"
  end
end
puts "#{files.size} files parsed, #{bad} with errors"
exit(bad.zero? ? 0 : 1)
