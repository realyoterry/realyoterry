import { useState, type ReactNode } from 'react';

const CategoryIcons: Record<string, ReactNode> = {
  'NPM Packages': (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="currentColor" className="w-8 h-8 text-[var(--sec)] opacity-70">
      <path d="M2 38.5h124v43.71H64v7.29H36.44v-7.29H2Zm6.89 36.43h13.78V53.07h6.89v21.86h6.89V45.79H8.89Zm34.44-29.14v36.42h13.78v-7.28h13.78V45.79Zm13.78 7.29H64v14.56h-6.89Zm20.67-7.29v29.14h13.78V53.07h6.89v21.86h6.89V53.07h6.89v21.86h6.89V45.79Z" />
    </svg>
  ),
  '\u200EChrome Extensions': (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-[var(--sec)] opacity-70" viewBox="0 0 190.5 190.5">
      <path fill="#fff" d="M95.252 142.873c26.304 0 47.627-21.324 47.627-47.628s-21.323-47.628-47.627-47.628-47.627 21.324-47.627 47.628 21.323 47.628 47.627 47.628z" />
      <path fill="#735280" d="m54.005 119.07-41.24-71.43a95.227 95.227 0 0 0-.003 95.25 95.234 95.234 0 0 0 82.496 47.61l41.24-71.43v-.011a47.613 47.613 0 0 1-17.428 17.443 47.62 47.62 0 0 1-47.632.007 47.62 47.62 0 0 1-17.433-17.437z" />
      <path fill="#e39dfc" d="m136.495 119.067-41.239 71.43a95.229 95.229 0 0 0 82.489-47.622A95.24 95.24 0 0 0 190.5 95.248a95.237 95.237 0 0 0-12.772-47.623H95.249l-.01.007a47.62 47.62 0 0 1 23.819 6.372 47.618 47.618 0 0 1 17.439 17.431 47.62 47.62 0 0 1-.001 47.633z" />
      <path fill="#ab5bab" d="M95.252 132.961c20.824 0 37.705-16.881 37.705-37.706S116.076 57.55 95.252 57.55 57.547 74.431 57.547 95.255s16.881 37.706 37.705 37.706z" />
      <path fill="#855c94" d="M95.252 47.628h82.479A95.237 95.237 0 0 0 142.87 12.76 95.23 95.23 0 0 0 95.245 0a95.222 95.222 0 0 0-47.623 12.767 95.23 95.23 0 0 0-34.856 34.872l41.24 71.43.011.006a47.62 47.62 0 0 1-.015-47.633 47.61 47.61 0 0 1 41.252-23.815z" />
    </svg>
  ),
  'Backend APIs': (
    <svg viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 text-[var(--sec)] opacity-70" fill="none">
      <path fill="currentColor" fillRule="evenodd" d="M68.692 334.16c-91.59 91.589-91.59 240.085 0 331.674L334.16 931.302c91.589 91.588 240.085 91.588 331.674-.001l265.468-265.467c91.588-91.59 91.588-240.085-.001-331.674L665.834 68.692c-91.59-91.59-240.085-91.59-331.674 0L68.692 334.16Zm431.302 330.06c90.694 0 164.216-73.522 164.216-164.216s-73.522-164.216-164.216-164.216-164.216 73.522-164.216 164.216S409.3 664.22 499.994 664.22Z" clipRule="evenodd" />
    </svg>
  ),
};

const SkillsList = () => {
  const [openItem, setOpenItem] = useState<string | null>(null);

  const skills = {
    'NPM Packages': ['Global packages (CLI)', 'FFmpeg processing', 'Cryptography libraries (AES)'],
    '\u200EChrome Extensions': ['Content and background extensions', 'Password managers (with AES encryption)', 'Webpage helpers & service workers'],
    'Backend APIs': ['Handy image manipulation', 'Simple REST API for demo websites', 'Encrypted database APIs'],
  };

  const toggleItem = (item: string) => {
    setOpenItem(openItem === item ? null : item);
  };

  return (
    <div className="text-left pt-3 md:pt-9">
      <h3 className="text-[var(--white)] text-3xl md:text-4xl font-semibold md:mb-6">What I make</h3>
      <ul className="space-y-4 mt-4 text-lg">
        {Object.entries(skills).map(([category, items], index) => (
          <li key={category} className="w-full">
            <div className="md:w-[400px] w-full bg-[var(--dark-transparent)] text-left hover:bg-opacity-80 transition-all border border-[var(--white-icon-tr)] rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => toggleItem(category)}
                aria-expanded={openItem === category}
                aria-controls={`skills-panel-${index}`}
                className="w-full text-left"
              >
              <div className="flex items-center gap-3 p-4">
                {CategoryIcons[category]}
                <div className="flex items-center gap-2 flex-grow justify-between">
                  <div className="min-w-0 max-w-[200px] md:max-w-none overflow-hidden">
                    <span className="block truncate text-[var(--white)] text-lg">{category}</span>
                  </div>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={`w-6 h-6 text-[var(--white)] transform transition-transform flex-shrink-0 ${openItem === category ? 'rotate-180' : ''}`}>
                    <path d="M11.9999 13.1714L16.9497 8.22168L18.3639 9.63589L11.9999 15.9999L5.63599 9.63589L7.0502 8.22168L11.9999 13.1714Z"></path>
                  </svg>
                </div>
              </div>
              </button>

              <div id={`skills-panel-${index}`} aria-hidden={openItem !== category} className={`overflow-hidden transition-all duration-300 px-4 ${openItem === category ? 'max-h-[500px] pb-4 opacity-100' : 'max-h-0 opacity-0'}`}>
                <ul className="space-y-2 text-[var(--white-icon)] text-sm">
                  {items.map((item, index) => (
                    <li key={index} className="flex items-center">
                      <span aria-hidden="true" className="pl-1">•</span>
                      <span className="pl-3">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default SkillsList;
