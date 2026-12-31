# Code style

Write code the way I write it by hand. These rules come from code I wrote myself, adapted to TypeScript. Rules marked *(added)* fill a gap the older code didn't cover. When a rule here and a clever shortcut disagree, follow the rule.

## Naming

- **Use full words that say what the value holds.** No single letters and no cut-down words (`idx`, `res`, `btn`, `val`, `cfg`), including inside `map`, `filter`, `sort` and event handlers.

  ```ts
  // Yes
  const overdueBooks = books.filter((book) => book.dueDate < today);
  // No
  const x = books.filter((b) => b.dueDate < t);
  ```

- **Give related values matching names:** `searchTerm`, `searchResults`, `setSearchTerm`.
- **Name functions verb first:** `getBooks`, `fetchBooks`, `renderBooks`, `deleteBook`. Event handlers start with `handle`: `handleChange`.
- **Start booleans with `is` or `has`,** and match the setter: `const [isLoading, setIsLoading] = useState(true);`
- **Constants:** `UPPER_CASE` for fixed settings (`PORT`), camelCase for option objects (`requestOptions`). Keep both at the top of the file.
- **Files:** one component per file, PascalCase, same name as the component (`BookList.tsx`, `BookCard.tsx`).

## Arguments

- **Unpack props in the signature** so the reader sees every input. Don't take `props` and dig into it later.
- **Pass each prop by name, one per line.** Don't spread an object into a component.

  ```tsx
  <BookCard
    key={book.id}
    title={book.title}
    author={book.author}
    pageCount={book.pageCount}
  />
  ```

- **Name parameters as carefully as variables:** `(firstBook, secondBook)`, not `(a, b)`.
- **With three or more arguments, take one object and unpack it** *(added)*, so each call says what every value is.

  ```ts
  function getLateFee({
    daysLate,
    dailyRate,
    maximumFee,
  }: LateFeeOptions): number {
    const totalFee = daysLate * dailyRate;

    return Math.min(totalFee, maximumFee);
  }
  ```

## Functions

- **One job each, short enough to explain out loud.**
- **Use `function` for components and top-level functions, and `const` arrows for helpers inside a component.** Export components as `export default function BookList(...)`.
- **Name each step before using it.** Prefer two or three plain lines to one dense line.
- **Handle the special case first with an `if`,** then a blank line, then the normal return. Spell out `if / else if` instead of nesting ternaries.

  ```ts
  const getVisibleBooks = (books: Book[]): Book[] => {
    if (!searchTerm.length) {
      return books;
    }

    const lowerCaseSearchTerm = searchTerm.toLowerCase();
    const matchingBooks = books.filter(({ title }) =>
      title.toLowerCase().includes(lowerCaseSearchTerm),
    );

    return matchingBooks;
  };
  ```

- **Put each step of a chain on its own line.**

## Components and state

- **Order inside a component:** state, handlers and helpers, effects, then the JSX.
- **One `useState` per value,** each with a real starting value (`""`, `[]`, `true`).
- **Keep the parent in charge of data.** It fetches and holds state, then passes values and handlers down to small display components.
- **Show loading with one ternary in the JSX:** `{isLoading ? <Spinner /> : <BookList books={visibleBooks} />}`
- **Work out filtered or sorted lists while rendering** *(added)*. Don't copy them into state with an effect.

## Data and errors

- **Use `async/await`, not `.then` chains.** In an effect, declare a named async function and call it.
- **Keep route handlers thin.** The route calls one named function that does the work.
- **Wrap outside calls in `try/catch` and name the error `error`.** Log it, then let the caller know it failed *(added)*. Never swallow it.

  ```ts
  // Gets the list of books from the library API
  async function getBooks(): Promise<Book[]> {
    try {
      const response = await fetch(BOOKS_URL, requestOptions);

      if (!response.ok) {
        throw new Error(`Books request failed with status ${response.status}`);
      }

      const books: Book[] = await response.json();
      return books;
    } catch (error) {
      console.error("Could not get books", error);
      throw error;
    }
  }
  ```

- **Secrets come from environment variables only.**

## Comments

- **Put one short, plain sentence above a block that needs it,** saying what it does: `// Filters the books by the search term`.
- Skip comments that repeat the code. Leave no commented-out code and no leftover `console.log`.

## TypeScript *(added, the older code was JavaScript)*

- **Declare props just above the component,** named after it: `interface BookCardProps`.
- **Type every parameter and the return value of every top-level function.** Let TypeScript work out local variables.
- **Name types as plain nouns:** `Book`, `LateFeeOptions`. No `IBook`, `TBook` or `any`.

  ```tsx
  interface BookCardProps {
    title: string;
    author: string;
    pageCount: number;
  }

  export default function BookCard({ title, author, pageCount }: BookCardProps) {
  ```

## Tests *(added)*

- Test the functions that make decisions first. Name each test as a sentence: `test("caps the late fee at the maximum", ...)`.

## Formatting

- Prettier defaults: two spaces, double quotes, semicolons, 80 columns.
- Imports: React first, then packages, then local files.
