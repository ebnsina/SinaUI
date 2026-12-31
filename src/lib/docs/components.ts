import { dependencies, devDependencies } from '../../../package.json';

type Row = [name: string, meaning: string];

export type ComponentDoc = {
	slug: string;
	/** The file in src/lib/ui, without .svelte. */
	file: string;
	name: string;
	group: 'Actions' | 'Inputs' | 'Layers' | 'Content';
	summary: string;
	motion: string;
	/** WAI-ARIA Authoring Practices pattern this follows. */
	pattern?: string;
	/** More examples, each in its own section. The file is src/lib/demos/<demo>.svelte. */
	examples?: { demo: string; title: string; text: string }[];
	keys: Row[];
	props: Row[];
};

const apg = (path: string) => `https://www.w3.org/WAI/ARIA/apg/patterns/${path}/`;

/** Every docs page, Markdown file, llms.txt and the site search are made from this list. */
export const components: ComponentDoc[] = [
	{
		slug: 'button',
		file: 'Button',
		name: 'Button',
		group: 'Actions',
		summary: 'Five looks and three sizes, and it waits for slow work by itself.',
		motion:
			'Gives a little when pressed. While it works, a spinner takes the label’s place and the width holds.',
		pattern: apg('button'),
		examples: [
			{ demo: 'button-outline', title: 'Outline', text: 'For the choice next to the main one.' },
			{ demo: 'button-soft', title: 'Soft', text: 'For actions that sit among other content.' },
			{ demo: 'button-danger', title: 'Danger', text: 'For the button that deletes. Ask first when it can’t be undone.' },
			{ demo: 'button-ghost', title: 'Ghost', text: 'For the quietest choice, like Cancel.' },
			{
				demo: 'button-link',
				title: 'Link',
				text: 'For going somewhere. With an href it is a real link, in any variant.'
			},
			{
				demo: 'button-icon',
				title: 'With an icon',
				text: 'Beside the label, or alone with square and an aria-label.'
			},
			{ demo: 'button-sizes', title: 'Sizes', text: 'All three grow a little for fingers.' },
			{
				demo: 'button-waiting',
				title: 'Waiting',
				text: 'Return a promise from onclick. The button spins, keeps its width and ignores more presses.'
			},
			{
				demo: 'button-disabled',
				title: 'Disabled',
				text: 'Can’t be pressed. Say nearby what is missing.'
			}
		],
		keys: [['Enter, Space', 'Press the button. A link answers to Enter only']],
		props: [
			['variant', 'solid, outline, soft, danger, ghost or link. Solid by default.'],
			['size', 'small, medium or large. Medium by default.'],
			['square', 'For a single icon. Add an aria-label to name it.'],
			['href', 'Renders a real link that looks the same.'],
			['onclick', 'Return a promise to show the spinner and ignore presses until it settles.'],
			['pendingAnnouncement', 'What screen readers hear after a second of waiting.'],
			['disabled', 'Stops presses. Add focusableWhenDisabled to keep it reachable.']
		]
	},
	{
		slug: 'split-button',
		file: 'SplitButton',
		name: 'Split button',
		group: 'Actions',
		summary: 'The usual action one press away, with its alternatives beside it.',
		motion: 'Both halves give as one piece, and the arrow turns over while the menu is open.',
		pattern: apg('menu-button'),
		examples: [
			{ demo: 'split-button-outline', title: 'Outline', text: 'One border around both, for a quieter main action.' },
			{ demo: 'split-button-soft', title: 'Soft', text: 'For toolbars and quieter places.' }
		],
		keys: [
			['Tab', 'Moves between the action and the arrow'],
			['Enter, Space', 'Press the action, or open the menu from the arrow'],
			['Up, Down', 'Move between the alternatives'],
			['Escape', 'Closes the menu and returns to the arrow']
		],
		props: [
			['label, onclick', 'The main action. Return a promise to make it wait.'],
			['icon', 'A snippet, shown before the label.'],
			['items', 'A list of { value, label, icon?, disabled?, separated? }.'],
			['onaction', 'Gets the value of the alternative that was chosen.'],
			['moreLabel', 'Names the arrow for screen readers. More options by default.'],
			['variant, size', 'solid, outline or soft, in small, medium or large.']
		]
	},
	{
		slug: 'copy-button',
		file: 'CopyButton',
		name: 'Copy button',
		group: 'Actions',
		summary: 'Copies text and says so in place, without changing size.',
		motion: 'The label blurs into a check, then comes back two seconds later.',
		pattern: apg('button'),
		examples: [
			{ demo: 'copy-button-icon', title: 'Icon only', text: 'The label still names it for screen readers.' }
		],
		keys: [['Enter, Space', 'Copy. The result is announced']],
		props: [
			['text', 'What lands on the clipboard.'],
			['label, copiedLabel, failedLabel', 'Copy, Copied and Failed by default.'],
			['square', 'Shows only the icon.'],
			['variant, size', 'The same looks and sizes as Button.']
		]
	},
	{
		slug: 'button-group',
		file: 'ButtonGroup',
		name: 'Button group',
		group: 'Actions',
		summary: 'A row of related actions that takes one Tab stop.',
		motion: 'One highlight travels between the buttons as the pointer moves.',
		pattern: apg('toolbar'),
		examples: [
			{
				demo: 'button-group-icons',
				title: 'With icons',
				text: 'Keep words on the main one. The rest can be icons, still named for screen readers.'
			}
		],
		keys: [
			['Tab', 'Enters and leaves the group'],
			['Left, Right', 'Move between buttons'],
			['Home, End', 'Go to the first or last button'],
			['Enter, Space', 'Press the button']
		],
		props: [
			['label', 'Names the group for screen readers.'],
			['actions', 'A list of { label, onclick, icon?, square?, disabled? }. Square shows only the icon.']
		]
	},
	{
		slug: 'confirm-morph',
		file: 'ConfirmMorph',
		name: 'Confirm morph',
		group: 'Actions',
		summary: 'A risky button that asks, works and offers an undo without leaving its spot.',
		motion:
			'The button widens to fit each step. It keeps room for the widest one, so nothing beside it moves.',
		examples: [
			{
				demo: 'confirm-morph-failed',
				title: 'When it fails',
				text: 'Says so in the same place, with a way to try again. This one fails the first time.'
			}
		],
		keys: [
			['Enter, Space', 'Ask for confirmation. Focus lands on Cancel, so pressing twice is safe'],
			['Tab', 'Moves between Cancel and Confirm'],
			['Escape', 'Goes back to the first button']
		],
		props: [
			['icon', 'Optional. Sits before the label.'],
			['label, question, confirmLabel', 'The button, what it asks, and the button that agrees.'],
			['pendingLabel, doneLabel, failedLabel', 'What is shown and announced at each step.'],
			['cancelLabel, retryLabel, undoLabel', 'Optional. Cancel, Try again and Undo by default.'],
			['onconfirm', 'Does the work. Reject the promise to show the failed step.'],
			['onundo', 'Optional. Adds an undo button once the work is done.']
		]
	},
	{
		slug: 'hold-button',
		file: 'HoldButton',
		name: 'Hold button',
		group: 'Actions',
		summary: 'For the few things nobody should do by accident.',
		motion: 'Fills while you hold and drains if you let go. At the end it draws a check.',
		pattern: apg('button'),
		keys: [
			['Hold Enter or Space', 'Fills the button, then does it'],
			['A single press from a screen reader', 'Asks for a second press instead']
		],
		props: [
			['label, doneLabel', 'What it says before and after.'],
			['icon', 'Optional. Sits before the label.'],
			['onheld', 'Runs once it has been held long enough.'],
			['time', 'How long to hold. 1200 milliseconds by default.'],
			['againLabel', 'Asks for the second press.'],
			['disabled', 'Optional.']
		]
	},
	{
		slug: 'menu',
		file: 'Menu',
		name: 'Menu',
		group: 'Actions',
		summary: 'A button that opens a list of actions.',
		motion:
			'Grows from its button while the arrow turns over. Opened from the keyboard, it appears at once.',
		pattern: apg('menu-button'),
		examples: [
			{
				demo: 'menu-shortcuts',
				title: 'Shortcuts',
				text: 'Shown the way each system writes them. Your app handles the keys.'
			},
			{
				demo: 'menu-choices',
				title: 'A setting inside',
				text: 'A row of icons to pick one from. The menu stays open, so people see what it does.'
			},
			{ demo: 'menu-icon', title: 'Icon only', text: 'For the end of a row or a card.' },
			{
				demo: 'menu-area',
				title: 'Right-click',
				text: 'Opens where you press. Shift+F10 opens it from the keyboard.'
			}
		],
		keys: [
			['Enter, Space, Down', 'Open the menu'],
			['Up, Down', 'Move between actions'],
			['A letter', 'Jumps to an action that starts with it'],
			['Escape', 'Closes it and returns to the button']
		],
		props: [
			['label', 'The button’s text. Names the menu for screen readers.'],
			['items', 'A list of { value, label, icon?, shortcut?, disabled?, separated? }. For a setting, add choices, a list of { value, label, icon }, and chosen.'],
			['onaction', 'Receives the chosen value.'],
			['icon', 'A snippet, shown before the label.'],
			['trigger', 'A snippet to show in the button instead of the label and arrow.'],
			['area', 'A snippet to right-click or press and hold, instead of a button.'],
			['align', 'start, center or end of the button. Start by default.'],
			['class', 'Button looks and sizes, like solid, ghost, small, square or wide.']
		]
	},
	{
		slug: 'toggle',
		file: 'Toggle',
		name: 'Toggle',
		group: 'Actions',
		summary: 'A button that stays on until you press it again.',
		motion: 'The icon dips and fills in. The color follows.',
		pattern: apg('button'),
		examples: [
			{ demo: 'toggle-icon', title: 'Icon alone', text: 'For a row of them, where the shapes speak for themselves.' },
			{ demo: 'toggle-sizes', title: 'Sizes', text: 'The same three as a button, so they stand in one row.' },
			{ demo: 'toggle-disabled', title: 'Disabled', text: 'Keeps showing whether it is on.' }
		],
		keys: [
			['Enter, Space', 'Turn it on or off']
		],
		props: [
			['label', 'Stays the same in both states. Screen readers say whether it is on.'],
			['pressed', 'Bindable.'],
			['icon', 'Optional. Fills in while it is on.'],
			['hideLabel', 'Shows the icon alone. The label still names it.'],
			['size', '"medium" by default, or "small" or "large".'],
			['disabled', 'Can’t be pressed.']
		]
	},
	{
		slug: 'morph-select',
		file: 'MorphSelect',
		name: 'Morph select',
		group: 'Inputs',
		summary: 'Choose one option from a list that opens in place.',
		motion: 'The field opens into its own list, then folds back. A choice from further down rises in, one from further up drops in.',
		pattern: apg('combobox'),
		examples: [
			{
				demo: 'morph-select-search',
				title: 'Search, groups and notes',
				text: 'For longer lists. The field itself becomes the search.'
			},
			{
				demo: 'morph-select-compact',
				title: 'In a row',
				text: 'As wide as its choice, across from its label. Good for settings.'
			}
		],
		keys: [
			['Enter, Space, Down', 'Open the list'],
			['Up, Down', 'Move between options'],
			['A letter', 'Jumps to an option that starts with it'],
			['Escape', 'Closes it without changing the choice']
		],
		props: [
			['label', 'The visible label.'],
			['options', 'A list of { value, label, icon?, note?, group?, disabled? }.'],
			['value', 'Bindable. The chosen value, or null.'],
			['search', 'What the search field says. Leave it out for no search.'],
			['emptyLabel', 'Shown when the search finds nothing.'],
			['compact', 'As wide as its choice, with the label beside it.'],
			['placeholder, name, disabled', 'Optional.']
		]
	},
	{
		slug: 'multi-select',
		file: 'MultiSelect',
		name: 'Multi-select',
		group: 'Inputs',
		summary: 'Choose several from a list, and see them in the field.',
		motion: 'Each choice draws its check and grows into the field as a chip. The number rolls when more don’t fit.',
		pattern: apg('combobox'),
		examples: [
			{ demo: 'multi-select-all', title: 'Choose all', text: 'A first row for everything. It shows a dash while only some are chosen.' },
			{ demo: 'multi-select-search', title: 'Search, groups and notes', text: 'For longer lists. The list stays open, so people can find one after another.' }
		],
		keys: [
			['Enter, Space, Down', 'Open the list'],
			['Up, Down', 'Move between options'],
			['Enter, Space', 'Choose one or take it back. With search, only Enter'],
			['A letter', 'Jumps to an option that starts with it'],
			['Escape', 'Closes the list and keeps the choices']
		],
		props: [
			['label', 'The visible label.'],
			['options', 'A list of { value, label, icon?, note?, group?, disabled? }.'],
			['value', 'Bindable. A list of the chosen values.'],
			['allLabel', 'Adds a first row that chooses everything.'],
			['search', 'What the search field says. Leave it out for no search.'],
			['emptyLabel', 'Shown when the search finds nothing.'],
			['clearLabel', 'Names the cross. "Clear" and the label by default.'],
			['placeholder, name, disabled', 'Optional.']
		]
	},
	{
		slug: 'text-field',
		file: 'TextField',
		name: 'Text field',
		group: 'Inputs',
		summary: 'One line of text, with help and errors in the right place.',
		motion: 'An error rises into the line where the hint was, so nothing below moves.',
		examples: [
			{
				demo: 'text-field-error',
				title: 'With an error',
				text: 'The browser’s own checks show here on submit. Pass your own message for the rest.'
			},
			{ demo: 'text-field-icon', title: 'With an icon', text: 'Any icon can sit before the text.' }
		],
		keys: [['Tab', 'Goes to the field. Its hint and error are read out with it']],
		props: [
			['label', 'The visible label.'],
			['value', 'Bindable.'],
			['hint, error', 'Optional. A line of help, and your own error message.'],
			['type', '"text" by default, or "email", "url", "tel" or "search".'],
			['icon', 'Optional. Sits before the text.'],
			['maxlength', 'The most characters. Shows a count.'],
			['placeholder, name, autocomplete, required, disabled', 'Optional.']
		]
	},
	{
		slug: 'text-area',
		file: 'TextArea',
		name: 'Text area',
		group: 'Inputs',
		summary: 'Room for several lines. It grows with the text, and never cuts what people paste.',
		motion: 'The box glides taller or shorter with the text, and only the digits that change roll.',
		examples: [
			{
				demo: 'text-area-limit',
				title: 'Past the limit',
				text: 'Nothing is cut. The count and the box turn red, and the form waits until the text fits.'
			},
			{
				demo: 'text-area-actions',
				title: 'With buttons',
				text: 'Buttons sit inside the box. A shortcut sends the form, and the box glides back once it is empty.'
			}
		],
		keys: [
			['Tab', 'Goes to the field, then to the buttons in it'],
			['Enter', 'Starts a new line'],
			['Ctrl or ⌘ Enter', 'Sends the form it is in']
		],
		props: [
			['label', 'The visible label.'],
			['value', 'Bindable.'],
			['hint, error', 'Optional. A line of help, and your own error message.'],
			['limit', 'The most characters. Shows a count, and holds back the form while the text is too long.'],
			['limitError', 'What it says past the limit.'],
			['leftLabel', 'What screen readers hear near the limit, from the number left.'],
			['rows, maxRows', 'How many lines it shows when empty, and before it scrolls. 3 and 10 by default.'],
			['actions', 'Optional. Buttons inside the box, under the text.'],
			['placeholder, name, required, disabled', 'Optional.']
		]
	},
	{
		slug: 'password-field',
		file: 'PasswordField',
		name: 'Password field',
		group: 'Inputs',
		summary: 'A password people can check before sending.',
		motion: 'A line draws across the eye when the password shows. Each rule ticks itself off.',
		examples: [
			{
				demo: 'password-field-rules',
				title: 'A new password',
				text: 'Lists what it needs while people type. Password managers offer to make one.'
			}
		],
		keys: [
			['Tab', 'Goes to the field, then to the eye'],
			['Enter, Space', 'On the eye, show or hide the password']
		],
		props: [
			['label', 'The visible label.'],
			['value', 'Bindable.'],
			['fresh', 'For choosing a password instead of signing in.'],
			['rules', 'Optional. A list of { label, test }.'],
			['hint, error', 'Optional. A line of help, and your own error message.'],
			['showLabel, capsLabel, metLabel', 'The words for the eye, Caps Lock and a rule that is met.'],
			['name, required, disabled', 'Optional.']
		]
	},
	{
		slug: 'code-field',
		file: 'CodeField',
		name: 'Code field',
		group: 'Inputs',
		summary: 'For the short code from a message. Paste it, or let the phone fill it in.',
		motion: 'Each character rises into its box. A wrong code shakes once.',
		keys: [
			['Left, Right', 'Move between characters'],
			['Backspace', 'Deletes the last one'],
			['Paste', 'Fills every box at once']
		],
		props: [
			['label', 'The visible label.'],
			['value', 'Bindable.'],
			['length', '6 by default.'],
			['pattern', '"digits" by default, or "letters" or "alphanumeric".'],
			['onfilled', 'Receives the code once the last character is in.'],
			['hint, error', 'Optional. A line of help, and your own error message.'],
			['name, required, disabled', 'Optional.']
		]
	},
	{
		slug: 'tag-field',
		file: 'TagField',
		name: 'Tag field',
		group: 'Inputs',
		summary: 'Collects a list of short words.',
		motion: 'A new tag pops in and the others slide along. One that is already there gives a nudge.',
		keys: [
			['Enter, comma', 'Add what is typed'],
			['Backspace', 'In an empty field, marks the last tag. Again removes it'],
			['Tab', 'Goes through the remove buttons']
		],
		props: [
			['label', 'The visible label.'],
			['value', 'Bindable. A list of words.'],
			['hint, error', 'Optional. A line of help, and your own error message.'],
			['announce', 'What screen readers hear when the list changes.'],
			['removeLabel', '"Remove" by default.'],
			['placeholder, name, disabled', 'Optional.']
		]
	},
	{
		slug: 'combobox',
		file: 'Combobox',
		name: 'Combobox',
		group: 'Inputs',
		summary: 'Type to find one option in a long list.',
		motion: 'The list drops out of the field and one highlight travels between results.',
		pattern: apg('combobox'),
		examples: [{ demo: 'combobox-server', title: 'From your server', text: 'For lists too long to send. It asks while people type, and only the newest answer counts.' }],
		keys: [
			['Down', 'Opens the list'],
			['Up, Down', 'Move between results'],
			['Enter', 'Chooses the highlighted result'],
			['Escape', 'Closes the list']
		],
		props: [
			['label', 'The visible label.'],
			['options', 'A list of { value, label, note?, disabled? }.'],
			['find', 'Instead of sending a long list: gets what was typed and a signal, and returns a promise of the options that match. `options` then only has to name the chosen one.'],
			['value', 'Bindable. The chosen value, or null.'],
			['findingLabel, failedLabel', 'What the list says while `find` looks, and when it fails.'],
			['clearLabel, showLabel', 'Names for the cross and the arrow.'],
			['placeholder, emptyLabel, name, disabled', 'Optional.']
		]
	},
	{
		slug: 'radio-group',
		file: 'RadioGroup',
		name: 'Radio group',
		group: 'Inputs',
		summary: 'Choose one of a few options, all in view.',
		motion: 'The dot, or the check, springs into the option you pick.',
		pattern: apg('radio'),
		examples: [
			{
				demo: 'radio-group-cards',
				title: 'As cards',
				text: 'For choices that need a line of detail. The whole card can be pressed.'
			},
			{
				demo: 'radio-group-check',
				title: 'With a check',
				text: 'The chosen card has a check at its end, and the others have no empty circle.'
			},
			{
				demo: 'radio-group-grid',
				title: 'Side by side',
				text: 'For more than a few cards. They stand in columns where there is room, and in one on a phone.'
			}
		],
		keys: [
			['Tab', 'Goes to the chosen option'],
			['Up, Down', 'Choose the next or previous option']
		],
		props: [
			['label', 'Names the group.'],
			['options', 'A list of { value, label, note?, end?, disabled? }.'],
			['value', 'Bindable. The chosen value, or null.'],
			['cards', 'Puts each option in a card.'],
			['grid', 'Cards stand side by side where there is room.'],
			['mark', '"dot" by default, or "check" for only a check at the end of the chosen one. Use it with cards.'],
			['name, required, disabled', 'Optional.']
		]
	},
	{
		slug: 'segmented-control',
		file: 'SegmentedControl',
		name: 'Segmented control',
		group: 'Inputs',
		summary: 'Switches between two to four choices in one press.',
		motion: 'The mark slides to the choice. From the keyboard it moves at once.',
		pattern: apg('radio'),
		examples: [
			{
				demo: 'segmented-control-icons',
				title: 'With icons',
				text: 'For views people switch often. The labels still name them.'
			}
		],
		keys: [
			['Tab', 'Goes to the choice'],
			['Left, Right', 'Choose the next or previous one']
		],
		props: [
			['label', 'Names the control for screen readers.'],
			['options', 'A list of { value, label, icon?, square?, disabled? }. Square shows only the icon.'],
			['value', 'Bindable. The first option by default.'],
			['wide', 'Fills the width, with every part the same.'],
			['name, disabled', 'Optional.']
		]
	},
	{
		slug: 'chip-group',
		file: 'ChipGroup',
		name: 'Chip group',
		group: 'Inputs',
		summary: 'Filters people switch on and off, each one press away.',
		motion: 'The words move over as the check is drawn, and the chip keeps its width. More chips grow in while the rest make room.',
		pattern: apg('button'),
		examples: [
			{ demo: 'chip-group-single', title: 'One at a time', text: 'A new choice replaces the last. Press it again to choose nothing.' },
			{ demo: 'chip-group-icons', title: 'With icons', text: 'The check takes the icon’s place while a chip is on.' },
			{ demo: 'chip-group-counts', title: 'With counts', text: 'Says how much is behind each one. Disable those with nothing.' }
		],
		keys: [
			['Tab', 'Goes to the chips, then to the button that shows more'],
			['Left, Right', 'Move between chips'],
			['Enter, Space', 'Turn one on or off']
		],
		props: [
			['label', 'Names the group for screen readers.'],
			['options', 'A list of { value, label, icon?, count?, disabled? }.'],
			['value', 'Bindable. A list of the values that are on.'],
			['multiple', 'True by default. False lets only one be on.'],
			['max', 'Optional. Folds the rest behind a button. Chips that are on stay in view.'],
			['moreLabel, lessLabel', '"+5 more" and "Show less" by default.'],
			['name, disabled', 'Optional. A name sends the choices with a form.']
		]
	},
	{
		slug: 'slider',
		file: 'Slider',
		name: 'Slider',
		group: 'Inputs',
		summary: 'Pick a number where the feel matters more than the digits.',
		motion: 'The thumb grows while you hold it, and follows your finger with no delay.',
		pattern: apg('slider'),
		examples: [
			{ demo: 'slider-range', title: 'A range', text: 'Two numbers make two thumbs. They never cross.' }
		],
		keys: [
			['Left, Right', 'Change by one step'],
			['Page Up, Page Down', 'Change by a large step'],
			['Home, End', 'Go to the lowest or highest value']
		],
		props: [
			['label', 'The visible label.'],
			['value', 'Bindable. A number, or a list of two for a range.'],
			['endLabels', 'Names for the two ends of a range.'],
			['min, max, step', '0, 100 and 1 by default.'],
			['format', 'Optional Intl.NumberFormat options, for percent or currency.'],
			['name, disabled', 'Optional.']
		]
	},
	{
		slug: 'date-picker',
		file: 'DatePicker',
		name: 'Date picker',
		group: 'Inputs',
		summary: 'Type a date, or pick it from a month.',
		motion: 'The calendar springs out of the field, or slides up on phones. A new month slides in from its side.',
		examples: [
			{
				demo: 'date-picker-range',
				title: 'A range',
				text: 'Two dates in one field. The calendar stays open until both are picked.'
			}
		],
		keys: [
			['Enter', 'In the field, accepts what is typed'],
			['Alt Down', 'Opens the calendar'],
			['Arrow keys', 'Move by a day or a week'],
			['Page Up, Page Down', 'Move by a month'],
			['Escape', 'Closes the calendar']
		],
		props: [
			['label', 'The visible label.'],
			['value', 'Bindable. A date like "2026-12-28", a list of two for a range, or null.'],
			['range', 'Picks a first and a last day.'],
			['endLabels', 'Names for the two ends of a range.'],
			['todayLabel', 'The button that goes back to this month. Today by default.'],
			['min, max', 'Optional. The first and last day anyone can pick.'],
			['unavailable', 'Optional. Days nobody can pick, like [{ weekday: [0, 6] }].'],
			['locale', 'The language of the names. The page’s own by default.'],
			['placeholder, name, required, disabled', 'Optional.']
		]
	},
	{
		slug: 'file-drop',
		file: 'FileDrop',
		name: 'File drop',
		group: 'Inputs',
		summary: 'Drop files, paste them or choose them.',
		motion: 'The papers fan out as you come near. Each file slides in, dots fill its row as it uploads, and a check draws itself at the end.',
		examples: [
			{
				demo: 'file-drop-form',
				title: 'In a form',
				text: 'Leave out the upload function, and the files go with the form instead.'
			}
		],
		keys: [
			['Enter, Space', 'On the box, choose files'],
			['Paste', 'With the box focused, adds copied files'],
			['Tab', 'Goes through the files and their buttons'],
			['Delete', 'On a file, removes it']
		],
		props: [
			['label', 'The visible label.'],
			['value', 'Bindable. A list of files.'],
			['upload', 'Optional. Sends one file, like (file, { progress, signal }) => Promise. A rejected one can be tried again.'],
			['status, retryLabel', 'The words for uploading, uploaded and failed, and on the retry button.'],
			['chooseLabel, prompt', 'The words in the box.'],
			['multiple, accept, maxSize, maxFiles', 'Optional. What it takes.'],
			['refuse', 'Says why a file was left out.'],
			['hint, error', 'Optional. A line of help in the box, and your own error message.'],
			['name, required, disabled', 'Optional.']
		]
	},
	{
		slug: 'number-field',
		file: 'NumberField',
		name: 'Number field',
		group: 'Inputs',
		summary: 'Type a number or step it with buttons.',
		motion: 'Each digit is a small wheel. Only the ones that change turn, and always the short way round.',
		examples: [
			{ demo: 'number-field-locale', title: 'Grouped as people there read it', text: 'Set a locale when its way of grouping digits differs from the page’s language.' }
		],
		pattern: apg('spinbutton'),
		keys: [
			['Up, Down', 'Change by one step'],
			['Page Up, Page Down', 'Change by a large step'],
			['Home, End', 'Go to the lowest or highest value']
		],
		props: [
			['label', 'The visible label. It also names both buttons.'],
			['value', 'Bindable. A number, or null when empty.'],
			['min, max, step', 'Optional limits.'],
			['format', 'Optional Intl.NumberFormat options, for currency or units.'],
			['locale', 'Optional. How digits group, like "en-IN" for 4,20,000. The page’s language unless set.'],
			['name, disabled', 'Optional.']
		]
	},
	{
		slug: 'checkbox',
		file: 'Checkbox',
		name: 'Checkbox',
		group: 'Inputs',
		summary: 'Turn one choice on or off, or show that a group is partly on.',
		motion: 'The box gives under a press and springs back as the mark is drawn.',
		pattern: apg('checkbox'),
		keys: [['Space', 'Checks or unchecks']],
		props: [
			['label', 'The visible label.'],
			['checked', 'Bindable. true, false or "indeterminate".'],
			['required, disabled, name', 'Optional.']
		]
	},
	{
		slug: 'switch',
		file: 'Switch',
		name: 'Switch',
		group: 'Inputs',
		summary: 'Turn a setting on or off right away.',
		motion: 'The thumb stretches while you press, then springs across.',
		pattern: apg('switch'),
		keys: [['Space, Enter', 'Turns it on or off']],
		props: [
			['label', 'The visible label.'],
			['checked', 'Bindable.'],
			['disabled, name', 'Optional.']
		]
	},
	{
		slug: 'calendar',
		file: 'Calendar',
		name: 'Calendar',
		group: 'Inputs',
		summary: 'A month that is always open, for one day, a stretch or several.',
		motion: 'A new month slides in from the side it lies on. With the keyboard it is there at once.',
		pattern: apg('dialog-modal/examples/datepicker-dialog'),
		examples: [
			{ demo: 'calendar-range', title: 'A stretch of days', text: 'Pick the first and the last. With two months in view, a stay over New Year fits.' },
			{ demo: 'calendar-multiple', title: 'Several days', text: 'Each press adds a day or takes it away. Fridays are off here.' }
		],
		keys: [
			['Arrow keys', 'Move by a day or a week'],
			['Page Up, Page Down', 'Move by a month, or a year with Shift'],
			['Home, End', 'Go to the first or last day of the week'],
			['Enter, Space', 'Pick the day'],
			['Escape', 'Drop a range that has only its first day']
		],
		props: [
			['label', 'Names the calendar for screen readers.'],
			['mode', '"single" by default, or "range" or "multiple".'],
			['value', 'Bindable. Text like "2026-12-28", or a list of them.'],
			['months', 'How many stand side by side. They stack when there is no room.'],
			['min, max', 'The first and last day people can pick.'],
			['unavailable', 'Days nobody can pick, like { weekday: [0, 6] }, a date, or { from, to }.'],
			['locale', 'The language of the names. The page’s own by default.'],
			['todayLabel', 'The button that goes back to this month.'],
			['disabled', 'Nothing can be picked.']
		]
	},
	{
		slug: 'time-field',
		file: 'TimeField',
		name: 'Time field',
		group: 'Inputs',
		summary: 'A time you can type without thinking about colons.',
		motion: 'The part you are typing in lights up, and the light moves on by itself.',
		examples: [
			{ demo: 'time-field-limits', title: 'Opening hours', text: 'Say what is wrong and what works instead.' },
			{ demo: 'time-field-seconds', title: 'To the second', text: 'With a 24-hour clock, whatever the language.' }
		],
		keys: [
			['0 to 9', 'Fill in the part, then go to the next'],
			['Up, Down', 'One more or one less'],
			['Left, Right', 'Go to the part before or after'],
			['A, P', 'Morning or afternoon'],
			['Backspace', 'Empty the part']
		],
		props: [
			['label', 'What it is for.'],
			['value', 'Bindable. Always 24-hour text like "14:30", or null.'],
			['clock', '12 or 24. The language of the page decides by default.'],
			['seconds', 'Asks for seconds too.'],
			['min, max', 'The earliest and latest time, like "09:00".'],
			['hint, error', 'A line of help, and your own message in its place.'],
			['locale', 'The language that decides the clock and the order.'],
			['name, required, disabled', 'As in any form field.']
		]
	},
	{
		slug: 'rating',
		file: 'Rating',
		name: 'Rating',
		group: 'Inputs',
		summary: 'A row of stars to give a score, or to show one.',
		motion: 'Stars fill from the start as the pointer moves over them, and the one you press dips.',
		pattern: apg('radio/examples/radio-rating'),
		examples: [
			{ demo: 'rating-half', title: 'Halves', text: 'Press the first half of a star.' },
			{ demo: 'rating-readonly', title: 'Only showing', text: 'An average fills the last star part of the way.' }
		],
		keys: [
			['Arrow keys', 'One star more or less'],
			['Tab', 'Go in and out. The stars are one stop.']
		],
		props: [
			['label', 'The question.'],
			['hideLabel', 'Keeps the label for screen readers only.'],
			['value', 'Bindable. null until somebody picks.'],
			['max', 'How many stars. 5 by default.'],
			['half', 'Lets people pick halves too.'],
			['readonly', 'Shows a score instead of asking. Any number works, like 4.3.'],
			['sayScore', 'Says a score out loud. "4 out of 5" by default.'],
			['name, required, disabled', 'As in any form field.']
		]
	},
	{
		slug: 'dialog',
		file: 'Dialog',
		name: 'Dialog',
		group: 'Layers',
		summary: 'A focused task over the page.',
		motion: 'Rises into focus, settles in the center and leaves faster than it came.',
		pattern: apg('dialog-modal'),
		examples: [
			{
				demo: 'dialog-long',
				title: 'Long content',
				text: 'The title and buttons stay put while the middle scrolls.'
			}
		],
		keys: [
			['Tab', 'Stays inside while it is open'],
			['Enter', 'Saves, from any field in a form'],
			['Escape', 'Closes it and returns to the button']
		],
		props: [
			['trigger, title', 'The button’s text and the dialog’s name.'],
			['description', 'Optional. Read out after the title.'],
			['open', 'Bindable.'],
			['actions', 'A snippet for the buttons at the bottom right.'],
			['alert', 'For a question that needs an answer. ConfirmDialog uses it.'],
			['wide', 'More room, for a longer form with fields side by side.']
		]
	},
	{
		slug: 'confirm-dialog',
		file: 'ConfirmDialog',
		name: 'Confirm dialog',
		group: 'Layers',
		summary: 'Asks before something that can’t be undone, then waits until it’s done.',
		motion: 'The button turns into a spinner without changing size. If it fails, room opens for the reason.',
		pattern: apg('alertdialog'),
		examples: [
			{
				demo: 'confirm-dialog-failed',
				title: 'When it fails',
				text: 'The dialog stays open and says so. The first try here always fails.'
			}
		],
		keys: [
			['Enter', 'Cancels at first: focus starts on the safe choice'],
			['Tab', 'Moves between the two answers'],
			['Escape', 'Cancels, unless the work has started']
		],
		props: [
			['trigger, title', 'The button’s text and the question.'],
			['description', 'What happens, and whether it can be undone.'],
			['confirmLabel, cancelLabel', 'Name the action, like Delete. Cancel by default.'],
			['danger', 'Makes the button red, for deleting something for good.'],
			['onconfirm', 'Return a promise to make the dialog wait. Reject it to show failedLabel.'],
			['failedLabel', 'What to say when it fails.'],
			['open', 'Bindable.']
		]
	},
	{
		slug: 'drawer',
		file: 'Drawer',
		name: 'Drawer',
		group: 'Layers',
		summary: 'A panel from the edge of the screen that you can swipe away.',
		motion: 'Slides in from its edge and follows a finger all the way back out.',
		pattern: apg('dialog-modal'),
		examples: [
			{
				demo: 'drawer-sheet',
				title: 'A sheet with stops',
				text: 'Opens halfway, so the page stays in view. Drag it, or press the handle, for the rest.'
			},
			{
				demo: 'drawer-auto',
				title: 'A panel, or a sheet on phones',
				text: 'Comes from the side on a wide screen and from the bottom on a narrow one.'
			}
		],
		keys: [
			['Tab', 'Stays inside while it is open'],
			['Up, Down', 'On the handle, move between stops'],
			['Escape', 'Closes it and returns to the button']
		],
		props: [
			['title', 'The drawer’s name.'],
			['trigger', 'The button’s text. Leave it out when something else sets open.'],
			['wide', 'More room at the side, for a record or a longer form.'],
			['side', '"end" by default, or "start", "bottom" or "auto".'],
			['stops', 'Where a bottom sheet can rest, as shares of the screen, like [0.5, 1].'],
			['resizeLabel', 'Names the handle. Resize by default.'],
			['description, actions', 'Optional.'],
			['open', 'Bindable.'],
			['class', 'Looks and sizes for the button, like ghost or small.']
		]
	},
	{
		slug: 'command-palette',
		file: 'CommandPalette',
		name: 'Command palette',
		group: 'Layers',
		summary: 'Search for an action or a page and go straight to it.',
		motion: 'Drops in when clicked. From its shortcut it appears at once, because people use that all day.',
		pattern: apg('combobox'),
		keys: [
			['Your shortcut', 'Opens it from anywhere'],
			['Up, Down', 'Move between results'],
			['Enter', 'Runs the highlighted result'],
			['An item’s shortcut', 'Runs it while the palette is open'],
			['Escape', 'Closes it']
		],
		props: [
			['title', 'Names the palette for screen readers.'],
			['groups', 'A list of { label, items: { value, label, icon?, note?, keywords?, shortcut? }[] }.'],
			['onselect', 'Receives the chosen value.'],
			['shortcut', 'Optional, like "mod+k".'],
			['placeholder, emptyLabel', 'Optional.'],
			['open', 'Bindable.']
		]
	},
	{
		slug: 'popover',
		file: 'Popover',
		name: 'Popover',
		group: 'Layers',
		summary: 'A small panel beside its button, for a few settings or details.',
		motion: 'Springs out of its button and folds back faster.',
		examples: [
			{
				demo: 'popover-note',
				title: 'A short explanation',
				text: 'For words that would crowd the page. It works on phones, where tooltips don’t.'
			},
			{
				demo: 'popover-list',
				title: 'A list behind an icon',
				text: 'A wide one has room for news. A long list scrolls inside it.'
			}
		],
		keys: [
			['Enter, Space', 'Open it'],
			['Tab', 'Moves through what is inside'],
			['Escape', 'Closes it and returns to the button']
		],
		props: [
			['trigger, title', 'The button’s text and the panel’s name.'],
			['icon', 'Optional. Sits before the button’s text.'],
			['iconOnly', 'Shows only the icon. The text still names the button.'],
			['wide', 'More room, for a list.'],
			['description', 'Optional.'],
			['side, align', '"bottom" and "start" by default.'],
			['class', 'Looks for the button, like "ghost small".'],
			['open', 'Bindable.']
		]
	},
	{
		slug: 'tooltip',
		file: 'Tooltip',
		name: 'Tooltip',
		group: 'Layers',
		summary: 'Names an icon button, or explains a control.',
		motion: 'Rises out of its button. Move along a row and the next one is simply there.',
		pattern: apg('tooltip'),
		examples: [
			{
				demo: 'tooltip-shortcut',
				title: 'With a shortcut',
				text: 'Shows ⌘ on a Mac and Ctrl elsewhere. The keys work here too.'
			},
			{
				demo: 'tooltip-info',
				title: 'Info button',
				text: 'With nothing else to do, a press opens it. That makes it work on touch screens.'
			},
			{
				demo: 'tooltip-blocked',
				title: 'Why a button is off',
				text: 'The button stays reachable, so everyone can find out what’s missing.'
			}
		],
		keys: [
			['Tab', 'Shows it when its button is reached'],
			['Enter, Space', 'Presses the button. On an info button, opens and closes the text'],
			['Escape', 'Hides it']
		],
		props: [
			['text', 'Plain text. Names a button that only has an icon, and describes any other.'],
			['onclick', 'What the button does. Without it, a press shows the text.'],
			['label', 'Names the button when the text explains something.'],
			['shortcut', 'Shown after the text, like mod+z. Your app handles the key.'],
			['blocked', 'Turns the button off but keeps it reachable.'],
			['class', 'Looks for the button, like square or ghost small.'],
			['side', '"top" by default.']
		]
	},
	{
		slug: 'hover-card',
		file: 'HoverCard',
		name: 'Hover card',
		group: 'Layers',
		summary: 'A look at what is behind a link, before going there.',
		motion: 'Grows from the link after a short wait, so passing over it opens nothing.',
		keys: [
			['Tab', 'Focus on the link opens it after the same wait'],
			['Enter', 'Follows the link'],
			['Escape', 'Closes it']
		],
		props: [
			['href', 'Where the link goes. Phones go straight there.'],
			['children, card', 'The link’s words, and what the card shows.'],
			['side', '"top" by default.']
		]
	},
	{
		slug: 'toast-stack',
		file: 'ToastStack',
		name: 'Toast stack',
		group: 'Layers',
		summary: 'Short messages that stack up in a corner.',
		motion: 'New messages push older ones back. Point at the stack and it fans out. Swipe one and it carries on the way it was going.',
		examples: [
			{
				demo: 'toast-stack-loading',
				title: 'Loading, then the result',
				text: 'One message changes in place. Every second try fails, and a failure stays until you answer it.'
			},
			{
				demo: 'toast-stack-undo',
				title: 'An action that takes a moment',
				text: 'Return a promise from the action and the message waits for it.'
			}
		],
		keys: [
			['F6', 'Moves to the newest message and back'],
			['Escape', 'Dismisses the message']
		],
		props: [
			['maxVisible', 'How many show at once. 3 by default.'],
			['side, align', 'Which corner. "bottom" and "end" by default. Phones always use the full width.'],
			['retryLabel', 'What an action says after it fails. Try again by default.'],
			['dismissLabel', 'Names the close button. Dismiss by default.'],
			['toast()', 'Import it from @ui-sdk/svelte/toast and call it anywhere.'],
			['toast.success(), .error(), .warning(), .info()', 'The same, with an icon.'],
			['toast.promise()', 'Loads, then turns into the result.']
		]
	},
	{
		slug: 'tabs',
		file: 'Tabs',
		name: 'Tabs',
		group: 'Content',
		summary: 'Switch between views of the same thing.',
		motion: 'The marker springs to the tab you press and the panel follows from that side. From the keyboard both are instant.',
		pattern: apg('tabs'),
		keys: [
			['Left, Right', 'Move between tabs'],
			['Home, End', 'Go to the first or last tab'],
			['Tab', 'Moves into the panel']
		],
		props: [
			['label', 'Names the tab list for screen readers.'],
			['tabs', 'A list of { value, label, disabled? } and anything your panel needs.'],
			['panel', 'A snippet that receives the open tab.'],
			['value', 'Bindable.']
		]
	},
	{
		slug: 'accordion',
		file: 'Accordion',
		name: 'Accordion',
		group: 'Content',
		summary: 'Questions that open to show their answers.',
		motion: 'The answer slides down into focus while the plus spins into a minus.',
		examples: [{ demo: 'accordion-padded', title: 'In a card', text: 'padded puts space beside the words, so the lines reach the edges of the card.' }],
		pattern: apg('accordion'),
		keys: [
			['Tab', 'Moves between questions'],
			['Enter, Space', 'Opens or closes one']
		],
		props: [
			['items', 'A list of { value, title } and anything your panel needs.'],
			['panel', 'A snippet that receives the item.'],
			['multiple', 'Lets several stay open.'],
			['padded', 'Puts space beside the words, for use in a card.'],
			['value', 'Bindable. The open items’ values.']
		]
	},
	{
		slug: 'stepper',
		file: 'Stepper',
		name: 'Stepper',
		group: 'Content',
		summary: 'Splits a long form into a few short steps.',
		motion: 'The line fills to the next step, its mark lights up, and the one before draws a check. The panel comes in from the side you are heading to.',
		examples: [
			{ demo: 'stepper-vertical', title: 'Vertical', text: 'Steps beside the panel, for longer lists. On a phone they move above it.' },
			{ demo: 'stepper-check', title: 'Checking a step', text: 'Return a promise from onnext. The button waits for it, and a step with an error says why it stayed.' }
		],
		keys: [
			['Tab', 'Moves to the steps, then to the panel'],
			['Arrow keys', 'Move between steps'],
			['Enter, Space', 'Open a step you can reach']
		],
		props: [
			['label', 'Names the steps for screen readers.'],
			['steps', 'A list of { value, label, note?, error? }. An error shows a warning mark, and its words replace the note.'],
			['value', 'Bindable. The step showing.'],
			['panel', 'A snippet that receives the step.'],
			['orientation', '"horizontal" by default, or "vertical".'],
			['onnext', 'Optional. Return false, or a promise of it, to stay on the step. Focus moves to the field to fix.'],
			['ondone', 'Runs on the last step. Return false to stay.'],
			['finished', 'Optional. A snippet that shows when all is done, with a Start over button.'],
			['done', 'Bindable. Whether the finished view shows.'],
			['onrestart', 'Runs on Start over.'],
			['backLabel, nextLabel, doneLabel, restartLabel', 'Back, Next, Finish and Start over by default.'],
			['completeLabel', 'Said after the name of a step that is done. "done" by default.']
		]
	},
	{
		slug: 'progress',
		file: 'Progress',
		name: 'Progress',
		group: 'Content',
		summary: 'Shows how far along something is, or that it is still going.',
		motion: 'The bar slides to each new value, and a check draws itself at the end.',
		examples: [
			{
				demo: 'progress-unknown',
				title: 'When nobody knows',
				text: 'Leave out the value, and a short piece sweeps across.'
			}
		],
		keys: [],
		props: [
			['label', 'The visible label.'],
			['value', 'A number, or null when nobody knows.'],
			['max', '100 by default.']
		]
	},
	{
		slug: 'breadcrumb',
		file: 'Breadcrumb',
		name: 'Breadcrumb',
		group: 'Content',
		summary: 'Shows where a page sits, and the way back up.',
		motion: 'New steps slide in from the left, and leave the same way.',
		pattern: apg('breadcrumb'),
		examples: [
			{
				demo: 'breadcrumb-long',
				title: 'A long path',
				text: 'The middle folds behind a button, so the start and the end stay in view.'
			}
		],
		keys: [
			['Tab', 'Goes through the links'],
			['Enter', 'Follows one, or unfolds the path']
		],
		props: [
			['crumbs', 'A list of { label, href }, from the top to this page.'],
			['max', 'Longer paths fold. 4 by default.'],
			['label, moreLabel', 'Names for the path and the button.']
		]
	},
	{
		slug: 'data-table',
		file: 'DataTable',
		name: 'Data table',
		group: 'Content',
		summary: 'Rows to sort, search, choose and page through, from five to many thousands.',
		motion: 'Click a heading and every row travels to its new place while the arrow turns. The count rolls as you choose.',
		pattern: apg('table'),
		examples: [
			{
				demo: 'data-table-pages',
				title: 'Search and pages',
				text: 'Pass what people typed as search. It finds accents without typing them, and you decide what an empty result says.'
			},
			{
				demo: 'data-table-open',
				title: 'Rows that open',
				text: 'Click anywhere in a row for the rest of it. From the keyboard, its first cell is the button.'
			},
			{
				demo: 'data-table-long',
				title: 'Very long',
				text: 'Ten thousand rows. Give it a height and TanStack Virtual draws only the ones in view.'
			},
			{
				demo: 'data-table-server',
				title: 'From a server',
				text: 'Give it a total, and your server does the sorting, searching and paging. TanStack Query loads and remembers the pages. TanStack Pacer waits until you stop typing.'
			}
		],
		keys: [
			['Tab', 'Goes through the headings, checkboxes and pages'],
			['Enter, Space', 'Sorts by the heading, ticks the checkbox, or opens the row'],
			['Up, Down', 'Moves between the checkboxes'],
			['Shift with a click', 'Ticks every row since the last one'],
			['Arrow keys', 'Scroll the table when it is taller or wider than its space']
		],
		props: [
			['label', 'Names the table for screen readers.'],
			['columns', 'A list of { key, label }. Optional: value (what to sort and show), cell (a snippet), number, sortable, width.'],
			['rows', 'Your data, a list of objects.'],
			['rowKey', 'The field that tells rows apart.'],
			['sort', 'Bindable. { key, direction }, with "asc" or "desc".'],
			['search', 'Shows only the rows that contain this text.'],
			['selectable', 'Adds a checkbox to every row.'],
			['selected', 'Bindable. The rowKey of every chosen row, as text.'],
			['pageSize', 'Bindable. Splits the rows into pages.'],
			['pageSizes', 'Optional. Lets people choose how many rows a page has, like [20, 50, 100].'],
			['page', 'Bindable. Starts at 1.'],
			['height', 'Any CSS height. The rows scroll under the headings, and only those in view are drawn.'],
			['total', 'How many rows your server has. Sorting, searching and paging are then up to the server.'],
			['loading', 'Shows placeholders, or dims the rows that are already there.'],
			['onopen', 'Makes every row open something, and gets the row.'],
			['empty', 'Text or a snippet for when there are no rows.'],
			['summary', 'The line under the table, from (total, selected).'],
			['selectLabel, selectAllLabel, clearLabel', 'The other words, for your language.']
		]
	},
	{
		slug: 'pagination',
		file: 'Pagination',
		name: 'Pagination',
		group: 'Content',
		summary: 'Moves through a long list one page at a time.',
		motion: 'The mark slides to the page you pick, and the numbers slide to make room.',
		keys: [
			['Tab', 'Goes through the pages'],
			['Enter', 'Goes to the page']
		],
		props: [
			['count', 'How many pages there are.'],
			['page', 'Bindable. Starts at 1.'],
			['href', 'Makes each page a real link, like (page) => `?page=${page}`.'],
			['label, previousLabel, nextLabel', 'Names for screen readers.'],
			['status', 'What narrow screens show instead of the numbers.']
		]
	},
	{
		slug: 'avatar',
		file: 'Avatar',
		name: 'Avatar',
		group: 'Content',
		summary: 'One person: a picture, or their initials until there is one.',
		motion: 'The picture fades in over the initials. The dot fills when someone comes online.',
		examples: [
			{ demo: 'avatar-status', title: 'Online or offline', text: 'A full dot or a hollow one, so nobody has to rely on color.' },
			{ demo: 'avatar-initials', title: 'Without a picture', text: 'Initials stand in, also when a picture fails to load.' },
			{ demo: 'avatar-sizes', title: 'Sizes', text: 'The initials and the dot grow with it.' }
		],
		keys: [],
		props: [
			['name', 'Read out, and where the initials come from.'],
			['src', 'Optional. The address of a picture.'],
			['size', '"medium" by default, or "small" or "large".'],
			['status', 'Optional. "online" or "offline".'],
			['statusLabel', 'What is said for the status. The status itself by default.'],
			['decorative', 'Set it when the name is written right beside it, so it isn’t said twice.']
		]
	},
	{
		slug: 'avatar-group',
		file: 'AvatarGroup',
		name: 'Avatar group',
		group: 'Content',
		summary: 'Shows who is here, with a number for the rest.',
		motion: 'A new face grows in and the others make room. One that leaves shrinks away.',
		examples: [
			{ demo: 'avatar-group-sizes', title: 'Sizes', text: 'Small for table rows, large for a page about the team.' }
		],
		keys: [],
		props: [
			['label', 'Names the group for screen readers.'],
			['people', 'A list of { name, src? }. Without a picture, the initials show.'],
			['max', 'How many faces before the number. 4 by default.'],
			['size', '"medium" by default, or "small" or "large".'],
			['more', 'Says who the number stands for.']
		]
	},
	{
		slug: 'badge',
		file: 'Badge',
		name: 'Badge',
		group: 'Content',
		summary: 'One or two words about the thing beside it.',
		motion: 'New words rise in, the badge glides to its new width, and a removed one shrinks away.',
		examples: [
			{ demo: 'badge-outline', title: 'Outline', text: 'The quietest look, for several in a row.' },
			{ demo: 'badge-solid', title: 'Solid', text: 'For the one that matters.' },
			{ demo: 'badge-primary', title: 'Primary', text: 'The only one in your accent color.' },
			{ demo: 'badge-status', title: 'Status', text: 'Each kind of news has its own color, the same in every theme, and its icon, so nobody has to rely on color.' },
			{ demo: 'badge-dot', title: 'Dot or spinner', text: 'A still dot for a state, a live one spins while work is going on.' },
			{ demo: 'badge-count', title: 'Count', text: 'A higher number comes from below, a lower one from above.' },
			{ demo: 'badge-icon', title: 'With an icon or picture', text: 'Put your own in the icon snippet.' },
			{ demo: 'badge-small', title: 'Small', text: 'For tables and tight rows, in any look.' },
			{ demo: 'badge-remove', title: 'Removable', text: 'It shrinks away first, then onremove runs. Focus moves to the next one.' }
		],
		keys: [['Enter, Space', 'On the cross, removes the badge']],
		props: [
			['label', 'The words or the number.'],
			['variant', '"soft" by default, or "outline" or "solid".'],
			['size', '"medium" by default, or "small".'],
			['tone', 'Sets the color. "primary" is your accent. "info", "success", "warning" and "error" also bring an icon, unless you give a dot or your own. Neutral by default.'],
			['dot', 'Optional. "still", or "live" for a small spinner.'],
			['icon', 'Optional. Your own icon or a small picture before the label.'],
			['onremove', 'Optional. Adds a cross. Take the badge out of your list here.'],
			['removeLabel', 'What the cross says before the label. "Remove" by default.']
		]
	},
	{
		slug: 'alert',
		file: 'Alert',
		name: 'Alert',
		group: 'Content',
		summary: 'Something people should know, right where it matters.',
		motion: 'Folds away when dismissed, and what is below moves up with it.',
		pattern: apg('alert'),
		examples: [
			{ demo: 'alert-info', title: 'Info', text: 'Good to know, with nothing to do.' },
			{ demo: 'alert-success', title: 'Success', text: 'Something worked, and people should know what comes next.' },
			{ demo: 'alert-actions', title: 'Error, with a way forward', text: 'Say what to do next, and put the button there.' },
			{ demo: 'alert-changes', title: 'When things change', text: 'Give the same alert a new tone and new words. They trade places without a jump.' }
		],
		keys: [['Enter, Space', 'On the cross, dismiss it']],
		props: [
			['title', 'The point, in a few words.'],
			['tone', '"info" by default, or "success", "warning" or "error".'],
			['open', 'Bindable.'],
			['dismissLabel', 'Adds a cross with this name.'],
			['children, actions', 'Optional. More words, and buttons under them.']
		]
	},
	{
		slug: 'skeleton',
		file: 'Skeleton',
		name: 'Skeleton',
		group: 'Content',
		summary: 'Holds the place of content that is on its way.',
		motion: 'The bars breathe one after another. The content rises in when it arrives.',
		keys: [],
		props: [
			['loading', 'Whether to show the bars or the content.'],
			['children', 'The real content.'],
			['lines', 'How many lines to stand in for. 3 by default.'],
			['picture', 'Adds a square before the lines.'],
			['label', 'Read out while it loads. Loading by default.']
		]
	},
	{
		slug: 'expandable-text',
		file: 'ExpandableText',
		name: 'Expandable text',
		group: 'Content',
		summary: 'Shows the first lines of a long text, with the rest one press away.',
		motion: 'The height, the fade and the arrow all move together, both ways.',
		pattern: apg('disclosure'),
		keys: [['Enter, Space', 'Open or close it']],
		props: [
			['children', 'The text. If it already fits, no button shows.'],
			['lines', 'How many lines show while closed. 3 by default.'],
			['open', 'Bindable.'],
			['moreLabel, lessLabel', 'Read more and Read less by default.']
		]
	},
	{
		slug: 'card',
		file: 'Card',
		name: 'Card',
		group: 'Content',
		summary: 'One thing, with its picture, its words and what you can do with it.',
		motion: 'As a link, the picture leans in a little and the card gives when pressed.',
		examples: [
			{ demo: 'card-link', title: 'As a link', text: 'The whole card answers, and screen readers hear one link with a short name.' },
			{ demo: 'card-icon', title: 'With an icon', text: 'A logo or an icon before the title.' },
			{ demo: 'card-row', title: 'In a row', text: 'Same height, buttons on one line, however long the text is.' }
		],
		keys: [
			['Enter', 'Open the card when it is a link']
		],
		props: [
			['title', 'Optional. A real heading.'],
			['text', 'Optional. A line or two under it.'],
			['level', 'The heading level, 2 to 4. 3 by default.'],
			['href', 'Makes the whole card one link.'],
			['media', 'Optional. A picture that runs to the edges.'],
			['icon', 'Optional. A logo or an icon before the title.'],
			['aside', 'Optional. A badge or a menu across from the title.'],
			['children', 'Anything else.'],
			['actions', 'Optional. Buttons at the bottom right.']
		]
	},
	{
		slug: 'empty-state',
		file: 'EmptyState',
		name: 'Empty state',
		group: 'Content',
		summary: 'For when there is nothing to show: why, and what to do next.',
		motion: 'When it takes the place of a list, the icon grows in and the words rise after it.',
		examples: [
			{ demo: 'empty-state-first', title: 'The first time', text: 'Say what will be here and how to begin.' },
			{ demo: 'empty-state-error', title: 'Something went wrong', text: 'Say that nothing is lost, if so, and let people try again.' }
		],
		keys: [],
		props: [
			['title', 'What is missing, in a few words.'],
			['text', 'Optional. What people can do about it.'],
			['icon', 'Optional.'],
			['tone', '"neutral" by default, or "error" when something went wrong.'],
			['level', 'The heading level, 2 to 4. 3 by default.'],
			['actions', 'Optional. One way forward, two at most.']
		]
	},
	{
		slug: 'timeline',
		file: 'Timeline',
		name: 'Timeline',
		group: 'Content',
		summary: 'What happened, or what happens next, in order.',
		motion: 'The line draws itself to the next step, and a new event pushes the others down.',
		examples: [
			{ demo: 'timeline-history', title: 'A history', text: 'No status, only what happened. A new one takes its place at the top.' },
			{ demo: 'timeline-icons', title: 'With icons', text: 'Show what kind of thing each one was.' }
		],
		keys: [],
		props: [
			['label', 'Names the list for screen readers.'],
			['events', 'A list of { id, title, time, datetime, text, status, icon }. Only id and title are needed.'],
			['status', 'On an event: "done", "current" or "upcoming". Leave it out for a plain history.'],
			['statusLabels', 'What the three are called, said after the title.']
		]
	},
	{
		slug: 'tree-view',
		file: 'TreeView',
		name: 'Tree view',
		group: 'Content',
		summary: 'Folders in folders, or anything else with parts inside parts.',
		motion: 'The arrow turns, the folder opens its lid and the rows below make room.',
		pattern: apg('treeview'),
		examples: [
			{ demo: 'tree-view-checks', title: 'With checkboxes', text: 'A folder shows a line while only some of it is checked.' }
		],
		keys: [
			['Up, Down', 'Go from row to row'],
			['Right', 'Open a folder, then go into it'],
			['Left', 'Close it, or go to the folder around it'],
			['Home, End', 'Go to the first or last row'],
			['Letters', 'Go to a name that starts with them'],
			['Enter', 'Choose it'],
			['Space', 'Choose it, or check it when there are checkboxes']
		],
		props: [
			['label', 'Names the tree for screen readers.'],
			['items', 'A list of { value, label, children, icon, disabled }.'],
			['value', 'Bindable. The chosen item.'],
			['expanded', 'Bindable. The open folders.'],
			['checkable', 'Adds checkboxes. Checking a folder checks all that is in it.'],
			['checked', 'Bindable. The checked items, without the folders around them.'],
			['icons', 'Draws a folder or a page before each name. On unless there are checkboxes.'],
			['onopen', 'Runs when someone presses an item or Enter on it.']
		]
	},
	{
		slug: 'carousel',
		file: 'Carousel',
		name: 'Carousel',
		group: 'Content',
		summary: 'Slides one after another, by swipe, button or key.',
		motion: 'Follows your finger, and the slide you came for steps forward. The bar below fills in.',
		pattern: apg('carousel'),
		examples: [
			{ demo: 'carousel-several', title: 'Several at once', text: 'For cards. The next one peeks in on phones.' },
			{ demo: 'carousel-autoplay', title: 'By itself', text: 'The bar shows how long is left. It rests while you point at it, and stays still for people who prefer less motion.' }
		],
		keys: [
			['Left, Right', 'Go to the slide before or after'],
			['Tab', 'Go through the slides, the bars and the buttons']
		],
		props: [
			['label', 'Names the carousel for screen readers.'],
			['items', 'Your own list, in any shape.'],
			['slide', 'A snippet that draws one item.'],
			['page', 'Bindable. Counts from 1.'],
			['perPage', 'How many fit side by side. Phones get one and a little of the next.'],
			['loop', 'Goes round.'],
			['autoplay', 'Turns the page after this many seconds. Adds a button to stop it.'],
			['pageLabel, previousLabel, nextLabel, playLabel, pauseLabel', 'What the buttons are called.']
		]
	},
	{
		slug: 'chart',
		file: 'Chart',
		name: 'Chart',
		group: 'Content',
		summary: 'Lines, areas and bars that say their numbers, by pointer, key or table.',
		motion: 'Hide a series and the others glide to their new scale.',
		examples: [
			{ demo: 'chart-line', title: 'Lines', text: 'To compare things over time. The third is dashed, so nobody has to rely on color.' },
			{ demo: 'chart-bar', title: 'Bars', text: 'To compare amounts side by side.' },
			{ demo: 'chart-stacked', title: 'Stacked', text: 'To show a total and what it is made of.' }
		],
		keys: [
			['Tab', 'Go to the chart, then to the names above it'],
			['Arrow keys', 'Go from point to point and hear each one'],
			['Escape', 'Close the numbers']
		],
		props: [
			['label', 'Says what the chart shows.'],
			['data', 'A list of rows, in order.'],
			['x', 'The key that names a row, written along the bottom.'],
			['series', 'A list of { key, label, color }. Colors come from --kit-series-1 to 3 unless you give one.'],
			['kind', '"line" by default, or "area" or "bar".'],
			['stacked', 'Piles areas or bars up, to show the whole and its parts.'],
			['height', '260 by default.'],
			['format', 'Writes a number, like (n) => `${n} km`.'],
			['tableLabel, chartLabel', 'The button that turns the chart into a table and back.']
		]
	},
	{
		slug: 'navigation-menu',
		file: 'NavigationMenu',
		name: 'Navigation menu',
		group: 'Content',
		summary: 'A row of links for the top of a website, with panels for the bigger parts.',
		motion: 'One panel serves all. It glides to the next button and changes its size on the way.',
		pattern: apg('disclosure/examples/disclosure-navigation'),
		keys: [
			['Tab', 'Go through the buttons, and into an open panel'],
			['Enter, Space', 'Open or close a panel'],
			['Arrow keys', 'Go along the row, or down into the panel'],
			['Escape', 'Close the panel']
		],
		props: [
			['label', 'Names the menu for screen readers, like "Main".'],
			['items', 'A list of { label, href } for a link, or { label, links } for a panel.'],
			['links', 'In a panel: a list of { label, href, text, icon }. The icon snippet gets the link and can be any size.'],
			['current', 'The address of the page people are on.'],
			['menuLabel', 'The button that opens it all where there is no room for a row. "Menu" by default.']
		]
	},
	{
		slug: 'sidebar',
		file: 'Sidebar',
		name: 'Sidebar',
		group: 'Content',
		summary: 'The list of pages at the side of an app. It folds to icons, and becomes a drawer on phones.',
		motion: 'The page slides over the names and the icons stay where they are.',
		examples: [
			{ demo: 'sidebar-quiet', title: 'Quieter', text: 'Muted names, and only an icon to fold it, for when the list takes too much attention. Pointing at the icon shows its name.' },
			{ demo: 'sidebar-inset', title: 'Inset', text: 'The page is a rounded panel on a gray frame. It still scrolls with the window, so going back finds its place.' }
		],
		keys: [
			['Tab', 'Go from item to item'],
			['Enter, Space', 'Open a page, or the items inside'],
			['Escape', 'Close the drawer on phones']
		],
		props: [
			['label', 'Names the list for screen readers.'],
			['groups', 'A list of { title, items }. An item is { label, href, icon, note }, or has items of its own.'],
			['current', 'The address of the page people are on.'],
			['collapsed', 'Bindable. Leaves only the icons. Save it if you want it to stay.'],
			['header, footer', 'Optional. Snippets above and below the list. They get whether it is folded.'],
			['collapseLabel, expandLabel, menuLabel', 'What the buttons are called.'],
			['hideCollapseLabel', 'Shows only the icon on the button that folds it, on the same row as the footer. The label still names it.'],
			['muted', 'Smaller, softer names, so the page stands out more than the list. The current page keeps its color.'],
			['inset', 'Puts the page in a rounded panel on a gray frame. Stick things in the page to var(--kit-page-top, 0px).'],
			['fade', 'With inset, fades the page out at the top and bottom while there is more to scroll to. For an app that fills the window. Leave it off if something sticks to the top of the page.'],
			['children', 'The page itself.']
		]
	},
	{
		slug: 'keyboard-key',
		file: 'KeyboardKey',
		name: 'Keyboard key',
		group: 'Content',
		summary: 'Shows which keys to press, the way they look on your keyboard.',
		motion: 'Goes down while you hold the real key.',
		examples: [
			{ demo: 'keyboard-key-text', title: 'In a sentence', text: 'Small ones keep the lines evenly spaced.' }
		],
		keys: [],
		props: [
			['keys', 'One key or several, like "enter" or "mod+shift+k". mod is ⌘ on a Mac and Ctrl elsewhere.'],
			['size', '"medium" by default, or "small" for a line of text.'],
			['live', 'Goes down while the real key is held.']
		]
	},
	{
		slug: 'spinner',
		file: 'Spinner',
		name: 'Spinner',
		group: 'Content',
		summary: 'Something is going on, and it won’t take long.',
		motion: 'Grows in as it starts to turn.',
		examples: [
			{ demo: 'spinner-sizes', title: 'Sizes', text: 'Small fits a line of text.' },
			{ demo: 'spinner-words', title: 'With words', text: 'Say what you are waiting for whenever you can.' },
			{ demo: 'spinner-delay', title: 'Only when it is slow', text: 'Quick work never flashes a spinner.' }
		],
		keys: [],
		props: [
			['label', 'Said by screen readers. "Loading" by default. Leave it empty beside words that say it.'],
			['size', '"medium" by default, or "small" or "large".'],
			['delay', 'Waits this many milliseconds before it shows.']
		]
	},
	{
		slug: 'divider',
		file: 'Divider',
		name: 'Divider',
		group: 'Content',
		summary: 'A thin line between two things, with a word in it if you like.',
		motion: 'None. It is there to be still.',
		examples: [
			{ demo: 'divider-plain', title: 'Plain', text: 'Between two parts of a text.' },
			{ demo: 'divider-vertical', title: 'Upright', text: 'As tall as the row it stands in.' }
		],
		keys: [],
		props: [
			['label', 'Optional. A word or two in the middle.'],
			['vertical', 'Stands between things in a row.']
		]
	}
];

export const groups = ['Actions', 'Inputs', 'Layers', 'Content'] as const;

const sources = import.meta.glob<string>('../ui/*', {
	query: '?raw',
	import: 'default',
	eager: true
});
const examples = import.meta.glob<string>('../demos/*.svelte', {
	query: '?raw',
	import: 'default',
	eager: true
});

function read(files: Record<string, string>, path: string) {
	const text = files[path];
	if (text === undefined) throw new Error(`Docs: ${path} is missing`);
	return text.trim();
}

export const sourceOf = (doc: ComponentDoc) => read(sources, `../ui/${doc.file}.svelte`);
/** The code people copy, with the imports their project uses. */
export const exampleOf = (demo: string) =>
	read(examples, `../demos/${demo}.svelte`).replace(/^(\t*)import \{ (.+) \} from '#lib';/m, (_, indent, names) =>
		names
			.split(', ')
			.map((name: string) => `${indent}import ${name} from '#lib/ui/${name}.svelte';`)
			.join('\n')
	);
/** The other files a component imports, and the ones those import. */
export function needs(doc: ComponentDoc): string[] {
	const direct = [...sourceOf(doc).matchAll(/from '\.\/([\w.]+)'/g)].map((match) => match[1]);
	const nested = components
		.filter((other) => direct.includes(`${other.file}.svelte`))
		.flatMap((other) => needs(other));
	return [...new Set([...direct, ...nested])];
}
export const tokens = read(sources, '../ui/kit.css');
/** Helpers in TypeScript are written without their ending in imports. */
export const helperFile = (name: string) => (name.includes('.') ? name : `${name}.ts`);

/** Small files that several components import. */
export const helpers = [
	{ name: 'CalendarMonths.svelte', text: 'The months, the arrows and the days in the calendar and the date picker.' },
	{ name: 'glide', text: 'Moves the highlight in the button group, menu, select and command palette.' },
	{ name: 'DitherFill.svelte', text: 'The dots that fill a row in the file drop while it uploads.' },
	{ name: 'FieldMessage.svelte', text: 'The hint and error under every field.' },
	{ name: 'RollingNumber.svelte', text: 'Rolls the digits in the number field and the counts under the text area and data table.' },
	{ name: 'reachable', text: 'Lets the keyboard scroll long text in the dialog and drawer, and wide tables.' },
	{ name: 'words', text: 'Every word the components say on their own, in one place to translate.' },
	{ name: 'GlidingHeight.svelte', text: 'Lets the page below tabs, steps and chips glide when they get taller or shorter.' }
].map((helper) => ({ ...helper, source: read(sources, `../ui/${helperFile(helper.name)}`) }));

/** The exact version of every package the components and examples are tested with. */
export const versions: Record<string, string> = Object.fromEntries(
	Object.entries({ ...devDependencies, ...dependencies }).map(([name, version]) => [name, version.replace('^', '')])
);
/** The packages some code imports, like "@tanstack/svelte-table". */
export const packagesIn = (code: string) =>
	[...new Set([...code.matchAll(/from '(@[\w-]+\/[\w-]+)/g)].map((match) => match[1]))].filter((name) => versions[name]);

/** Everything to copy for a component: its file, the ones it imports and the styles. */
export const filesOf = (doc: ComponentDoc) => [
	{ name: `${doc.file}.svelte`, content: sourceOf(doc) },
	...needs(doc).map((name) => ({ name: helperFile(name), content: read(sources, `../ui/${helperFile(name)}`) })),
	{ name: 'kit.css', content: tokens }
];
/** What those files run on. The styles build on the core package. */
export const packagesOf = (doc: ComponentDoc) => [
	...new Set(['@ui-sdk/core', '@ui-sdk/svelte', ...filesOf(doc).flatMap(({ content }) => packagesIn(content))])
];
