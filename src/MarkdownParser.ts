const blogpostMarkdown = `# control

*humans should focus on bigger problems*

## Setup

\`\`\`bash
git clone git@github.com:anysphere/control
\`\`\`

\`\`\`bash
./init.sh
\`\`\`

## Folder structure

**The most important folders are:**

1. \`vscode\`: this is our fork of vscode, as a submodule.
2. \`milvus\`: this is where our Rust server code lives.
3. \`schema\`: this is our Protobuf definitions for communication between the client and the server.

Each of the above folders should contain fairly comprehensive README files; please read them. If something is missing, or not working, please add it to the README!

Some less important folders:

1. \`release\`: this is a collection of scripts and guides for releasing various things.
2. \`infra\`: infrastructure definitions for the on-prem deployment.
3. \`third_party\`: where we keep our vendored third party dependencies.

## Miscellaneous things that may or may not be useful

##### Where to find rust-proto definitions

They are in a file called \`aiserver.v1.rs\`. It might not be clear where that file is. Run \`rg --files --no-ignore bazel-out | rg aiserver.v1.rs\` to find the file.

## Releasing

Within \`vscode/\`:

- Bump the version
- Then:

\`\`\`
git checkout build-todesktop
git merge main
git push origin build-todesktop
\`\`\`

- Wait for 14 minutes for gulp and ~30 minutes for todesktop
- Go to todesktop.com, test the build locally and hit release
`;


let currentContainer: HTMLElement | null = null; 

// Do not edit this method
function runStream() {
    currentContainer = document.getElementById('markdownContainer')!;

    // this randomly split the markdown into tokens between 2 and 20 characters long
    // simulates the behavior of an ml model thats giving you weirdly chunked tokens
    const tokens: string[] = [];
    let remainingMarkdown = blogpostMarkdown;
    while (remainingMarkdown.length > 0) {
        const tokenLength = Math.floor(Math.random() * 18) + 2;
        const token = remainingMarkdown.slice(0, tokenLength);
        tokens.push(token);
        remainingMarkdown = remainingMarkdown.slice(tokenLength);
    }

    const toCancel = setInterval(() => {
        const token = tokens.shift();
        if (token) {
            addToken(token);
        } else {
            clearInterval(toCancel);
        }
    }, 20);
}

// Reset function to clear the container
function resetContainer() {
    const container = document.getElementById('markdownContainer');
    if (container) {
        container.innerHTML = '';
    }
    // Reset parser state
    mode = 'NORMAL';
    backtickBuffer = '';
    activeElement = null;
    pendingText = '';
    lineStart = true;
}


/* 
Please edit the addToken method to support at least inline codeblocks and codeblocks. Feel free to add any other methods you need.
This starter code does token streaming with no styling right now. Your job is to write the parsing logic to make the styling work.

Note: don't be afraid of using globals for state. For this challenge, speed is preferred over cleanliness.
 */

let mode: 'NORMAL' | 'INLINE_CODE' | 'CODE_BLOCK' | 'CODE_BLOCK_LANG' = 'NORMAL';
let backtickBuffer = '';
let activeElement: HTMLElement | null = null;
let pendingText = '';
let lineStart = true;

function addToken(token: string) {
    if (!currentContainer) return;

    for (let i = 0; i < token.length; i++) {
        const char = token[i];

        // Handle backticks
        if (char === '`') {
            backtickBuffer += '`';
            
            // Check for inline code (single backtick)
            if (backtickBuffer === '`' && mode === 'NORMAL') {
                flushPendingText();
                mode = 'INLINE_CODE';
                activeElement = document.createElement('code');
                activeElement.style.background = '#f0f0f0';
                activeElement.style.padding = '2px 4px';
                activeElement.style.borderRadius = '3px';
                currentContainer.appendChild(activeElement);
                backtickBuffer = '';
                continue;
            }
            
            if (backtickBuffer === '`' && mode === 'INLINE_CODE') {
                mode = 'NORMAL';
                activeElement = null;
                backtickBuffer = '';
                continue;
            }
            
            // Check for code block (triple backtick)
            if (backtickBuffer === '```' && mode === 'NORMAL') {
                flushPendingText();
                mode = 'CODE_BLOCK_LANG';
                activeElement = document.createElement('pre');
                activeElement.style.background = '#f8f8f8';
                activeElement.style.padding = '12px';
                activeElement.style.borderRadius = '4px';
                activeElement.style.border = '1px solid #e0e0e0';
                activeElement.style.whiteSpace = 'pre-wrap';
                activeElement.style.fontFamily = 'monospace';
                currentContainer.appendChild(activeElement);
                backtickBuffer = '';
                continue;
            }
            
            if (backtickBuffer === '```' && mode === 'CODE_BLOCK') {
                mode = 'NORMAL';
                activeElement = null;
                backtickBuffer = '';
                continue;
            }
            
            continue;
        }

        // Handle newlines
        if (char === '\n') {
            lineStart = true;
            
            if (mode === 'CODE_BLOCK_LANG') {
                mode = 'CODE_BLOCK';
                if (activeElement) {
                    activeElement.innerText += char;
                }
                backtickBuffer = '';
                continue;
            }
        } else if (lineStart && char !== ' ' && char !== '\t') {
            lineStart = false;
        }

        // Handle headers (only at line start)
        if (lineStart && char === '#' && mode === 'NORMAL') {
            flushPendingText();
            // Look ahead to count header level
            let headerLevel = 1;
            let j = i + 1;
            while (j < token.length && token[j] === '#' && headerLevel < 6) {
                headerLevel++;
                j++;
            }
            
            // Skip the # characters
            i = j - 1;
            
            const headerElement = document.createElement(`h${headerLevel}`);
            headerElement.style.margin = '16px 0 8px 0';
            headerElement.style.fontWeight = 'bold';
            currentContainer.appendChild(headerElement);
            activeElement = headerElement;
            lineStart = false;
            continue;
        }

        // Reset backtick buffer on non-backtick characters
        if (backtickBuffer.length > 0) {
            // Add the buffered backticks as regular text
            if (activeElement) {
                activeElement.innerText += backtickBuffer;
            } else {
                pendingText += backtickBuffer;
            }
            backtickBuffer = '';
        }

        // Add current character
        if (activeElement) {
            activeElement.innerText += char;
        } else {
            pendingText += char;
        }
    }
    
    // Flush any remaining pending text
    flushPendingText();
}

function flushPendingText() {
    if (pendingText && currentContainer) {
        const span = document.createElement('span');
        span.innerText = pendingText;
        currentContainer.appendChild(span);
        pendingText = '';
    }
}
