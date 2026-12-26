#!/usr/bin/env node
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function (x) {
    if (typeof require !== "undefined")
        return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
});
var __commonJS = (cb, mod) => function __require2() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
        for (let key of __getOwnPropNames(from))
            if (!__hasOwnProp.call(to, key) && key !== except)
                __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target, mod));
var require_error = __commonJS({
    "node_modules/commander/lib/error.js"(exports) {
        "use strict";
        var CommanderError2 = class extends Error {
            constructor(exitCode, code, message) {
                super(message);
                Error.captureStackTrace(this, this.constructor);
                this.name = this.constructor.name;
                this.code = code;
                this.exitCode = exitCode;
                this.nestedError = void 0;
            }
        };
        var InvalidArgumentError2 = class extends CommanderError2 {
            constructor(message) {
                super(1, "commander.invalidArgument", message);
                Error.captureStackTrace(this, this.constructor);
                this.name = this.constructor.name;
            }
        };
        exports.CommanderError = CommanderError2;
        exports.InvalidArgumentError = InvalidArgumentError2;
    }
});
var require_argument = __commonJS({
    "node_modules/commander/lib/argument.js"(exports) {
        "use strict";
        var { InvalidArgumentError: InvalidArgumentError2 } = require_error();
        var Argument2 = class {
            constructor(name, description) {
                this.description = description || "";
                this.variadic = false;
                this.parseArg = void 0;
                this.defaultValue = void 0;
                this.defaultValueDescription = void 0;
                this.argChoices = void 0;
                switch (name[0]) {
                    case "<":
                        this.required = true;
                        this._name = name.slice(1, -1);
                        break;
                    case "[":
                        this.required = false;
                        this._name = name.slice(1, -1);
                        break;
                    default:
                        this.required = true;
                        this._name = name;
                        break;
                }
                if (this._name.length > 3 && this._name.slice(-3) === "...") {
                    this.variadic = true;
                    this._name = this._name.slice(0, -3);
                }
            }
            name() {
                return this._name;
            }
            _concatValue(value, previous) {
                if (previous === this.defaultValue || !Array.isArray(previous)) {
                    return [value];
                }
                return previous.concat(value);
            }
            default(value, description) {
                this.defaultValue = value;
                this.defaultValueDescription = description;
                return this;
            }
            argParser(fn) {
                this.parseArg = fn;
                return this;
            }
            choices(values) {
                this.argChoices = values.slice();
                this.parseArg = (arg, previous) => {
                    if (!this.argChoices.includes(arg)) {
                        throw new InvalidArgumentError2(`Allowed choices are ${this.argChoices.join(", ")}.`);
                    }
                    if (this.variadic) {
                        return this._concatValue(arg, previous);
                    }
                    return arg;
                };
                return this;
            }
            argRequired() {
                this.required = true;
                return this;
            }
            argOptional() {
                this.required = false;
                return this;
            }
        };
        function humanReadableArgName(arg) {
            const nameOutput = arg.name() + (arg.variadic === true ? "..." : "");
            return arg.required ? "<" + nameOutput + ">" : "[" + nameOutput + "]";
        }
        exports.Argument = Argument2;
        exports.humanReadableArgName = humanReadableArgName;
    }
});
var require_help = __commonJS({
    "node_modules/commander/lib/help.js"(exports) {
        "use strict";
        var { humanReadableArgName } = require_argument();
        var Help2 = class {
            constructor() {
                this.helpWidth = void 0;
                this.sortSubcommands = false;
                this.sortOptions = false;
                this.showGlobalOptions = false;
            }
            visibleCommands(cmd) {
                const visibleCommands = cmd.commands.filter((cmd2) => !cmd2._hidden);
                const helpCommand = cmd._getHelpCommand();
                if (helpCommand && !helpCommand._hidden) {
                    visibleCommands.push(helpCommand);
                }
                if (this.sortSubcommands) {
                    visibleCommands.sort((a, b) => {
                        return a.name().localeCompare(b.name());
                    });
                }
                return visibleCommands;
            }
            compareOptions(a, b) {
                const getSortKey = (option) => {
                    return option.short ? option.short.replace(/^-/, "") : option.long.replace(/^--/, "");
                };
                return getSortKey(a).localeCompare(getSortKey(b));
            }
            visibleOptions(cmd) {
                const visibleOptions = cmd.options.filter((option) => !option.hidden);
                const helpOption = cmd._getHelpOption();
                if (helpOption && !helpOption.hidden) {
                    const removeShort = helpOption.short && cmd._findOption(helpOption.short);
                    const removeLong = helpOption.long && cmd._findOption(helpOption.long);
                    if (!removeShort && !removeLong) {
                        visibleOptions.push(helpOption);
                    }
                    else if (helpOption.long && !removeLong) {
                        visibleOptions.push(cmd.createOption(helpOption.long, helpOption.description));
                    }
                    else if (helpOption.short && !removeShort) {
                        visibleOptions.push(cmd.createOption(helpOption.short, helpOption.description));
                    }
                }
                if (this.sortOptions) {
                    visibleOptions.sort(this.compareOptions);
                }
                return visibleOptions;
            }
            visibleGlobalOptions(cmd) {
                if (!this.showGlobalOptions)
                    return [];
                const globalOptions = [];
                for (let ancestorCmd = cmd.parent; ancestorCmd; ancestorCmd = ancestorCmd.parent) {
                    const visibleOptions = ancestorCmd.options.filter((option) => !option.hidden);
                    globalOptions.push(...visibleOptions);
                }
                if (this.sortOptions) {
                    globalOptions.sort(this.compareOptions);
                }
                return globalOptions;
            }
            visibleArguments(cmd) {
                if (cmd._argsDescription) {
                    cmd.registeredArguments.forEach((argument) => {
                        argument.description = argument.description || cmd._argsDescription[argument.name()] || "";
                    });
                }
                if (cmd.registeredArguments.find((argument) => argument.description)) {
                    return cmd.registeredArguments;
                }
                return [];
            }
            subcommandTerm(cmd) {
                const args = cmd.registeredArguments.map((arg) => humanReadableArgName(arg)).join(" ");
                return cmd._name + (cmd._aliases[0] ? "|" + cmd._aliases[0] : "") + (cmd.options.length ? " [options]" : "") +
                    (args ? " " + args : "");
            }
            optionTerm(option) {
                return option.flags;
            }
            argumentTerm(argument) {
                return argument.name();
            }
            longestSubcommandTermLength(cmd, helper) {
                return helper.visibleCommands(cmd).reduce((max, command) => {
                    return Math.max(max, helper.subcommandTerm(command).length);
                }, 0);
            }
            longestOptionTermLength(cmd, helper) {
                return helper.visibleOptions(cmd).reduce((max, option) => {
                    return Math.max(max, helper.optionTerm(option).length);
                }, 0);
            }
            longestGlobalOptionTermLength(cmd, helper) {
                return helper.visibleGlobalOptions(cmd).reduce((max, option) => {
                    return Math.max(max, helper.optionTerm(option).length);
                }, 0);
            }
            longestArgumentTermLength(cmd, helper) {
                return helper.visibleArguments(cmd).reduce((max, argument) => {
                    return Math.max(max, helper.argumentTerm(argument).length);
                }, 0);
            }
            commandUsage(cmd) {
                let cmdName = cmd._name;
                if (cmd._aliases[0]) {
                    cmdName = cmdName + "|" + cmd._aliases[0];
                }
                let ancestorCmdNames = "";
                for (let ancestorCmd = cmd.parent; ancestorCmd; ancestorCmd = ancestorCmd.parent) {
                    ancestorCmdNames = ancestorCmd.name() + " " + ancestorCmdNames;
                }
                return ancestorCmdNames + cmdName + " " + cmd.usage();
            }
            commandDescription(cmd) {
                return cmd.description();
            }
            subcommandDescription(cmd) {
                return cmd.summary() || cmd.description();
            }
            optionDescription(option) {
                const extraInfo = [];
                if (option.argChoices) {
                    extraInfo.push(`choices: ${option.argChoices.map((choice) => JSON.stringify(choice)).join(", ")}`);
                }
                if (option.defaultValue !== void 0) {
                    const showDefault = option.required || option.optional || option.isBoolean() && typeof option.defaultValue === "boolean";
                    if (showDefault) {
                        extraInfo.push(`default: ${option.defaultValueDescription || JSON.stringify(option.defaultValue)}`);
                    }
                }
                if (option.presetArg !== void 0 && option.optional) {
                    extraInfo.push(`preset: ${JSON.stringify(option.presetArg)}`);
                }
                if (option.envVar !== void 0) {
                    extraInfo.push(`env: ${option.envVar}`);
                }
                if (extraInfo.length > 0) {
                    return `${option.description} (${extraInfo.join(", ")})`;
                }
                return option.description;
            }
            argumentDescription(argument) {
                const extraInfo = [];
                if (argument.argChoices) {
                    extraInfo.push(`choices: ${argument.argChoices.map((choice) => JSON.stringify(choice)).join(", ")}`);
                }
                if (argument.defaultValue !== void 0) {
                    extraInfo.push(`default: ${argument.defaultValueDescription || JSON.stringify(argument.defaultValue)}`);
                }
                if (extraInfo.length > 0) {
                    const extraDescripton = `(${extraInfo.join(", ")})`;
                    if (argument.description) {
                        return `${argument.description} ${extraDescripton}`;
                    }
                    return extraDescripton;
                }
                return argument.description;
            }
            formatHelp(cmd, helper) {
                const termWidth = helper.padWidth(cmd, helper);
                const helpWidth = helper.helpWidth || 80;
                const itemIndentWidth = 2;
                const itemSeparatorWidth = 2;
                function formatItem(term, description) {
                    if (description) {
                        const fullText = `${term.padEnd(termWidth + itemSeparatorWidth)}${description}`;
                        return helper.wrap(fullText, helpWidth - itemIndentWidth, termWidth + itemSeparatorWidth);
                    }
                    return term;
                }
                function formatList(textArray) {
                    return textArray.join("\n").replace(/^/gm, " ".repeat(itemIndentWidth));
                }
                let output = [`Usage: ${helper.commandUsage(cmd)}`, ""];
                const commandDescription = helper.commandDescription(cmd);
                if (commandDescription.length > 0) {
                    output = output.concat([
                        helper.wrap(commandDescription, helpWidth, 0),
                        ""
                    ]);
                }
                const argumentList = helper.visibleArguments(cmd).map((argument) => {
                    return formatItem(helper.argumentTerm(argument), helper.argumentDescription(argument));
                });
                if (argumentList.length > 0) {
                    output = output.concat(["Arguments:", formatList(argumentList), ""]);
                }
                const optionList = helper.visibleOptions(cmd).map((option) => {
                    return formatItem(helper.optionTerm(option), helper.optionDescription(option));
                });
                if (optionList.length > 0) {
                    output = output.concat(["Options:", formatList(optionList), ""]);
                }
                if (this.showGlobalOptions) {
                    const globalOptionList = helper.visibleGlobalOptions(cmd).map((option) => {
                        return formatItem(helper.optionTerm(option), helper.optionDescription(option));
                    });
                    if (globalOptionList.length > 0) {
                        output = output.concat([
                            "Global Options:",
                            formatList(globalOptionList),
                            ""
                        ]);
                    }
                }
                const commandList = helper.visibleCommands(cmd).map((cmd2) => {
                    return formatItem(helper.subcommandTerm(cmd2), helper.subcommandDescription(cmd2));
                });
                if (commandList.length > 0) {
                    output = output.concat(["Commands:", formatList(commandList), ""]);
                }
                return output.join("\n");
            }
            padWidth(cmd, helper) {
                return Math.max(helper.longestOptionTermLength(cmd, helper), helper.longestGlobalOptionTermLength(cmd, helper), helper.longestSubcommandTermLength(cmd, helper), helper.longestArgumentTermLength(cmd, helper));
            }
            wrap(str, width, indent, minColumnWidth = 40) {
                const indents = " \\f\\t\\v   -   　\uFEFF";
                const manualIndent = new RegExp(`[\\n][${indents}]+`);
                if (str.match(manualIndent))
                    return str;
                const columnWidth = width - indent;
                if (columnWidth < minColumnWidth)
                    return str;
                const leadingStr = str.slice(0, indent);
                const columnText = str.slice(indent).replace("\r\n", "\n");
                const indentString = " ".repeat(indent);
                const zeroWidthSpace = "​";
                const breaks = `\\s${zeroWidthSpace}`;
                const regex = new RegExp(`
|.{1,${columnWidth - 1}}([${breaks}]|$)|[^${breaks}]+?([${breaks}]|$)`, "g");
                const lines = columnText.match(regex) || [];
                return leadingStr + lines.map((line, i) => {
                    if (line === "\n")
                        return "";
                    return (i > 0 ? indentString : "") + line.trimEnd();
                }).join("\n");
            }
        };
        exports.Help = Help2;
    }
});
var require_option = __commonJS({
    "node_modules/commander/lib/option.js"(exports) {
        "use strict";
        var { InvalidArgumentError: InvalidArgumentError2 } = require_error();
        var Option2 = class {
            constructor(flags, description) {
                this.flags = flags;
                this.description = description || "";
                this.required = flags.includes("<");
                this.optional = flags.includes("[");
                this.variadic = /\w\.\.\.[>\]]$/.test(flags);
                this.mandatory = false;
                const optionFlags = splitOptionFlags(flags);
                this.short = optionFlags.shortFlag;
                this.long = optionFlags.longFlag;
                this.negate = false;
                if (this.long) {
                    this.negate = this.long.startsWith("--no-");
                }
                this.defaultValue = void 0;
                this.defaultValueDescription = void 0;
                this.presetArg = void 0;
                this.envVar = void 0;
                this.parseArg = void 0;
                this.hidden = false;
                this.argChoices = void 0;
                this.conflictsWith = [];
                this.implied = void 0;
            }
            default(value, description) {
                this.defaultValue = value;
                this.defaultValueDescription = description;
                return this;
            }
            preset(arg) {
                this.presetArg = arg;
                return this;
            }
            conflicts(names) {
                this.conflictsWith = this.conflictsWith.concat(names);
                return this;
            }
            implies(impliedOptionValues) {
                let newImplied = impliedOptionValues;
                if (typeof impliedOptionValues === "string") {
                    newImplied = { [impliedOptionValues]: true };
                }
                this.implied = Object.assign(this.implied || {}, newImplied);
                return this;
            }
            env(name) {
                this.envVar = name;
                return this;
            }
            argParser(fn) {
                this.parseArg = fn;
                return this;
            }
            makeOptionMandatory(mandatory = true) {
                this.mandatory = !!mandatory;
                return this;
            }
            hideHelp(hide = true) {
                this.hidden = !!hide;
                return this;
            }
            _concatValue(value, previous) {
                if (previous === this.defaultValue || !Array.isArray(previous)) {
                    return [value];
                }
                return previous.concat(value);
            }
            choices(values) {
                this.argChoices = values.slice();
                this.parseArg = (arg, previous) => {
                    if (!this.argChoices.includes(arg)) {
                        throw new InvalidArgumentError2(`Allowed choices are ${this.argChoices.join(", ")}.`);
                    }
                    if (this.variadic) {
                        return this._concatValue(arg, previous);
                    }
                    return arg;
                };
                return this;
            }
            name() {
                if (this.long) {
                    return this.long.replace(/^--/, "");
                }
                return this.short.replace(/^-/, "");
            }
            attributeName() {
                return camelcase(this.name().replace(/^no-/, ""));
            }
            is(arg) {
                return this.short === arg || this.long === arg;
            }
            isBoolean() {
                return !this.required && !this.optional && !this.negate;
            }
        };
        var DualOptions = class {
            constructor(options) {
                this.positiveOptions = new Map();
                this.negativeOptions = new Map();
                this.dualOptions = new Set();
                options.forEach((option) => {
                    if (option.negate) {
                        this.negativeOptions.set(option.attributeName(), option);
                    }
                    else {
                        this.positiveOptions.set(option.attributeName(), option);
                    }
                });
                this.negativeOptions.forEach((value, key) => {
                    if (this.positiveOptions.has(key)) {
                        this.dualOptions.add(key);
                    }
                });
            }
            valueFromOption(value, option) {
                const optionKey = option.attributeName();
                if (!this.dualOptions.has(optionKey))
                    return true;
                const preset = this.negativeOptions.get(optionKey).presetArg;
                const negativeValue = preset !== void 0 ? preset : false;
                return option.negate === (negativeValue === value);
            }
        };
        function camelcase(str) {
            return str.split("-").reduce((str2, word) => {
                return str2 + word[0].toUpperCase() + word.slice(1);
            });
        }
        function splitOptionFlags(flags) {
            let shortFlag;
            let longFlag;
            const flagParts = flags.split(/[ |,]+/);
            if (flagParts.length > 1 && !/^[[<]/.test(flagParts[1]))
                shortFlag = flagParts.shift();
            longFlag = flagParts.shift();
            if (!shortFlag && /^-[^-]$/.test(longFlag)) {
                shortFlag = longFlag;
                longFlag = void 0;
            }
            return { shortFlag, longFlag };
        }
        exports.Option = Option2;
        exports.DualOptions = DualOptions;
    }
});
var require_suggestSimilar = __commonJS({
    "node_modules/commander/lib/suggestSimilar.js"(exports) {
        "use strict";
        var maxDistance = 3;
        function editDistance(a, b) {
            if (Math.abs(a.length - b.length) > maxDistance)
                return Math.max(a.length, b.length);
            const d = [];
            for (let i = 0; i <= a.length; i++) {
                d[i] = [i];
            }
            for (let j = 0; j <= b.length; j++) {
                d[0][j] = j;
            }
            for (let j = 1; j <= b.length; j++) {
                for (let i = 1; i <= a.length; i++) {
                    let cost = 1;
                    if (a[i - 1] === b[j - 1]) {
                        cost = 0;
                    }
                    else {
                        cost = 1;
                    }
                    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
                    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
                        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
                    }
                }
            }
            return d[a.length][b.length];
        }
        function suggestSimilar(word, candidates) {
            if (!candidates || candidates.length === 0)
                return "";
            candidates = Array.from(new Set(candidates));
            const searchingOptions = word.startsWith("--");
            if (searchingOptions) {
                word = word.slice(2);
                candidates = candidates.map((candidate) => candidate.slice(2));
            }
            let similar = [];
            let bestDistance = maxDistance;
            const minSimilarity = 0.4;
            candidates.forEach((candidate) => {
                if (candidate.length <= 1)
                    return;
                const distance = editDistance(word, candidate);
                const length = Math.max(word.length, candidate.length);
                const similarity = (length - distance) / length;
                if (similarity > minSimilarity) {
                    if (distance < bestDistance) {
                        bestDistance = distance;
                        similar = [candidate];
                    }
                    else if (distance === bestDistance) {
                        similar.push(candidate);
                    }
                }
            });
            similar.sort((a, b) => a.localeCompare(b));
            if (searchingOptions) {
                similar = similar.map((candidate) => `--${candidate}`);
            }
            if (similar.length > 1) {
                return `
(Did you mean one of ${similar.join(", ")}?)`;
            }
            if (similar.length === 1) {
                return `
(Did you mean ${similar[0]}?)`;
            }
            return "";
        }
        exports.suggestSimilar = suggestSimilar;
    }
});
var require_command = __commonJS({
    "node_modules/commander/lib/command.js"(exports) {
        "use strict";
        var EventEmitter = __require("node:events").EventEmitter;
        var childProcess = __require("node:child_process");
        var path13 = __require("node:path");
        var fs9 = __require("node:fs");
        var process2 = __require("node:process");
        var { Argument: Argument2, humanReadableArgName } = require_argument();
        var { CommanderError: CommanderError2 } = require_error();
        var { Help: Help2 } = require_help();
        var { Option: Option2, DualOptions } = require_option();
        var { suggestSimilar } = require_suggestSimilar();
        var Command2 = class _Command extends EventEmitter {
            constructor(name) {
                super();
                this.commands = [];
                this.options = [];
                this.parent = null;
                this._allowUnknownOption = false;
                this._allowExcessArguments = true;
                this.registeredArguments = [];
                this._args = this.registeredArguments;
                this.args = [];
                this.rawArgs = [];
                this.processedArgs = [];
                this._scriptPath = null;
                this._name = name || "";
                this._optionValues = {};
                this._optionValueSources = {};
                this._storeOptionsAsProperties = false;
                this._actionHandler = null;
                this._executableHandler = false;
                this._executableFile = null;
                this._executableDir = null;
                this._defaultCommandName = null;
                this._exitCallback = null;
                this._aliases = [];
                this._combineFlagAndOptionalValue = true;
                this._description = "";
                this._summary = "";
                this._argsDescription = void 0;
                this._enablePositionalOptions = false;
                this._passThroughOptions = false;
                this._lifeCycleHooks = {};
                this._showHelpAfterError = false;
                this._showSuggestionAfterError = true;
                this._outputConfiguration = {
                    writeOut: (str) => process2.stdout.write(str),
                    writeErr: (str) => process2.stderr.write(str),
                    getOutHelpWidth: () => process2.stdout.isTTY ? process2.stdout.columns : void 0,
                    getErrHelpWidth: () => process2.stderr.isTTY ? process2.stderr.columns : void 0,
                    outputError: (str, write) => write(str)
                };
                this._hidden = false;
                this._helpOption = void 0;
                this._addImplicitHelpCommand = void 0;
                this._helpCommand = void 0;
                this._helpConfiguration = {};
            }
            copyInheritedSettings(sourceCommand) {
                this._outputConfiguration = sourceCommand._outputConfiguration;
                this._helpOption = sourceCommand._helpOption;
                this._helpCommand = sourceCommand._helpCommand;
                this._helpConfiguration = sourceCommand._helpConfiguration;
                this._exitCallback = sourceCommand._exitCallback;
                this._storeOptionsAsProperties = sourceCommand._storeOptionsAsProperties;
                this._combineFlagAndOptionalValue = sourceCommand._combineFlagAndOptionalValue;
                this._allowExcessArguments = sourceCommand._allowExcessArguments;
                this._enablePositionalOptions = sourceCommand._enablePositionalOptions;
                this._showHelpAfterError = sourceCommand._showHelpAfterError;
                this._showSuggestionAfterError = sourceCommand._showSuggestionAfterError;
                return this;
            }
            _getCommandAndAncestors() {
                const result = [];
                for (let command = this; command; command = command.parent) {
                    result.push(command);
                }
                return result;
            }
            command(nameAndArgs, actionOptsOrExecDesc, execOpts) {
                let desc = actionOptsOrExecDesc;
                let opts = execOpts;
                if (typeof desc === "object" && desc !== null) {
                    opts = desc;
                    desc = null;
                }
                opts = opts || {};
                const [, name, args] = nameAndArgs.match(/([^ ]+) *(.*)/);
                const cmd = this.createCommand(name);
                if (desc) {
                    cmd.description(desc);
                    cmd._executableHandler = true;
                }
                if (opts.isDefault)
                    this._defaultCommandName = cmd._name;
                cmd._hidden = !!(opts.noHelp || opts.hidden);
                cmd._executableFile = opts.executableFile || null;
                if (args)
                    cmd.arguments(args);
                this._registerCommand(cmd);
                cmd.parent = this;
                cmd.copyInheritedSettings(this);
                if (desc)
                    return this;
                return cmd;
            }
            createCommand(name) {
                return new _Command(name);
            }
            createHelp() {
                return Object.assign(new Help2(), this.configureHelp());
            }
            configureHelp(configuration) {
                if (configuration === void 0)
                    return this._helpConfiguration;
                this._helpConfiguration = configuration;
                return this;
            }
            configureOutput(configuration) {
                if (configuration === void 0)
                    return this._outputConfiguration;
                Object.assign(this._outputConfiguration, configuration);
                return this;
            }
            showHelpAfterError(displayHelp = true) {
                if (typeof displayHelp !== "string")
                    displayHelp = !!displayHelp;
                this._showHelpAfterError = displayHelp;
                return this;
            }
            showSuggestionAfterError(displaySuggestion = true) {
                this._showSuggestionAfterError = !!displaySuggestion;
                return this;
            }
            addCommand(cmd, opts) {
                if (!cmd._name) {
                    throw new Error(`Command passed to .addCommand() must have a name
- specify the name in Command constructor or using .name()`);
                }
                opts = opts || {};
                if (opts.isDefault)
                    this._defaultCommandName = cmd._name;
                if (opts.noHelp || opts.hidden)
                    cmd._hidden = true;
                this._registerCommand(cmd);
                cmd.parent = this;
                cmd._checkForBrokenPassThrough();
                return this;
            }
            createArgument(name, description) {
                return new Argument2(name, description);
            }
            argument(name, description, fn, defaultValue) {
                const argument = this.createArgument(name, description);
                if (typeof fn === "function") {
                    argument.default(defaultValue).argParser(fn);
                }
                else {
                    argument.default(fn);
                }
                this.addArgument(argument);
                return this;
            }
            arguments(names) {
                names.trim().split(/ +/).forEach((detail) => {
                    this.argument(detail);
                });
                return this;
            }
            addArgument(argument) {
                const previousArgument = this.registeredArguments.slice(-1)[0];
                if (previousArgument && previousArgument.variadic) {
                    throw new Error(`only the last argument can be variadic '${previousArgument.name()}'`);
                }
                if (argument.required && argument.defaultValue !== void 0 && argument.parseArg === void 0) {
                    throw new Error(`a default value for a required argument is never used: '${argument.name()}'`);
                }
                this.registeredArguments.push(argument);
                return this;
            }
            helpCommand(enableOrNameAndArgs, description) {
                if (typeof enableOrNameAndArgs === "boolean") {
                    this._addImplicitHelpCommand = enableOrNameAndArgs;
                    return this;
                }
                enableOrNameAndArgs = enableOrNameAndArgs ?? "help [command]";
                const [, helpName, helpArgs] = enableOrNameAndArgs.match(/([^ ]+) *(.*)/);
                const helpDescription = description ?? "display help for command";
                const helpCommand = this.createCommand(helpName);
                helpCommand.helpOption(false);
                if (helpArgs)
                    helpCommand.arguments(helpArgs);
                if (helpDescription)
                    helpCommand.description(helpDescription);
                this._addImplicitHelpCommand = true;
                this._helpCommand = helpCommand;
                return this;
            }
            addHelpCommand(helpCommand, deprecatedDescription) {
                if (typeof helpCommand !== "object") {
                    this.helpCommand(helpCommand, deprecatedDescription);
                    return this;
                }
                this._addImplicitHelpCommand = true;
                this._helpCommand = helpCommand;
                return this;
            }
            _getHelpCommand() {
                const hasImplicitHelpCommand = this._addImplicitHelpCommand ?? (this.commands.length && !this._actionHandler && !this._findCommand("help"));
                if (hasImplicitHelpCommand) {
                    if (this._helpCommand === void 0) {
                        this.helpCommand(void 0, void 0);
                    }
                    return this._helpCommand;
                }
                return null;
            }
            hook(event, listener) {
                const allowedValues = ["preSubcommand", "preAction", "postAction"];
                if (!allowedValues.includes(event)) {
                    throw new Error(`Unexpected value for event passed to hook : '${event}'.
Expecting one of '${allowedValues.join("', '")}'`);
                }
                if (this._lifeCycleHooks[event]) {
                    this._lifeCycleHooks[event].push(listener);
                }
                else {
                    this._lifeCycleHooks[event] = [listener];
                }
                return this;
            }
            exitOverride(fn) {
                if (fn) {
                    this._exitCallback = fn;
                }
                else {
                    this._exitCallback = (err) => {
                        if (err.code !== "commander.executeSubCommandAsync") {
                            throw err;
                        }
                        else {
                        }
                    };
                }
                return this;
            }
            _exit(exitCode, code, message) {
                if (this._exitCallback) {
                    this._exitCallback(new CommanderError2(exitCode, code, message));
                }
                process2.exit(exitCode);
            }
            action(fn) {
                const listener = (args) => {
                    const expectedArgsCount = this.registeredArguments.length;
                    const actionArgs = args.slice(0, expectedArgsCount);
                    if (this._storeOptionsAsProperties) {
                        actionArgs[expectedArgsCount] = this;
                    }
                    else {
                        actionArgs[expectedArgsCount] = this.opts();
                    }
                    actionArgs.push(this);
                    return fn.apply(this, actionArgs);
                };
                this._actionHandler = listener;
                return this;
            }
            createOption(flags, description) {
                return new Option2(flags, description);
            }
            _callParseArg(target, value, previous, invalidArgumentMessage) {
                try {
                    return target.parseArg(value, previous);
                }
                catch (err) {
                    if (err.code === "commander.invalidArgument") {
                        const message = `${invalidArgumentMessage} ${err.message}`;
                        this.error(message, { exitCode: err.exitCode, code: err.code });
                    }
                    throw err;
                }
            }
            _registerOption(option) {
                const matchingOption = option.short && this._findOption(option.short) || option.long && this._findOption(option.long);
                if (matchingOption) {
                    const matchingFlag = option.long && this._findOption(option.long) ? option.long : option.short;
                    throw new Error(`Cannot add option '${option.flags}'${this._name && ` to command '${this._name}'`} due to conflicting flag '${matchingFlag}'
-  already used by option '${matchingOption.flags}'`);
                }
                this.options.push(option);
            }
            _registerCommand(command) {
                const knownBy = (cmd) => {
                    return [cmd.name()].concat(cmd.aliases());
                };
                const alreadyUsed = knownBy(command).find((name) => this._findCommand(name));
                if (alreadyUsed) {
                    const existingCmd = knownBy(this._findCommand(alreadyUsed)).join("|");
                    const newCmd = knownBy(command).join("|");
                    throw new Error(`cannot add command '${newCmd}' as already have command '${existingCmd}'`);
                }
                this.commands.push(command);
            }
            addOption(option) {
                this._registerOption(option);
                const oname = option.name();
                const name = option.attributeName();
                if (option.negate) {
                    const positiveLongFlag = option.long.replace(/^--no-/, "--");
                    if (!this._findOption(positiveLongFlag)) {
                        this.setOptionValueWithSource(name, option.defaultValue === void 0 ? true : option.defaultValue, "default");
                    }
                }
                else if (option.defaultValue !== void 0) {
                    this.setOptionValueWithSource(name, option.defaultValue, "default");
                }
                const handleOptionValue = (val, invalidValueMessage, valueSource) => {
                    if (val == null && option.presetArg !== void 0) {
                        val = option.presetArg;
                    }
                    const oldValue = this.getOptionValue(name);
                    if (val !== null && option.parseArg) {
                        val = this._callParseArg(option, val, oldValue, invalidValueMessage);
                    }
                    else if (val !== null && option.variadic) {
                        val = option._concatValue(val, oldValue);
                    }
                    if (val == null) {
                        if (option.negate) {
                            val = false;
                        }
                        else if (option.isBoolean() || option.optional) {
                            val = true;
                        }
                        else {
                            val = "";
                        }
                    }
                    this.setOptionValueWithSource(name, val, valueSource);
                };
                this.on("option:" + oname, (val) => {
                    const invalidValueMessage = `error: option '${option.flags}' argument '${val}' is invalid.`;
                    handleOptionValue(val, invalidValueMessage, "cli");
                });
                if (option.envVar) {
                    this.on("optionEnv:" + oname, (val) => {
                        const invalidValueMessage = `error: option '${option.flags}' value '${val}' from env '${option.envVar}' is invalid.`;
                        handleOptionValue(val, invalidValueMessage, "env");
                    });
                }
                return this;
            }
            _optionEx(config, flags, description, fn, defaultValue) {
                if (typeof flags === "object" && flags instanceof Option2) {
                    throw new Error("To add an Option object use addOption() instead of option() or requiredOption()");
                }
                const option = this.createOption(flags, description);
                option.makeOptionMandatory(!!config.mandatory);
                if (typeof fn === "function") {
                    option.default(defaultValue).argParser(fn);
                }
                else if (fn instanceof RegExp) {
                    const regex = fn;
                    fn = (val, def) => {
                        const m = regex.exec(val);
                        return m ? m[0] : def;
                    };
                    option.default(defaultValue).argParser(fn);
                }
                else {
                    option.default(fn);
                }
                return this.addOption(option);
            }
            option(flags, description, parseArg, defaultValue) {
                return this._optionEx({}, flags, description, parseArg, defaultValue);
            }
            requiredOption(flags, description, parseArg, defaultValue) {
                return this._optionEx({ mandatory: true }, flags, description, parseArg, defaultValue);
            }
            combineFlagAndOptionalValue(combine = true) {
                this._combineFlagAndOptionalValue = !!combine;
                return this;
            }
            allowUnknownOption(allowUnknown = true) {
                this._allowUnknownOption = !!allowUnknown;
                return this;
            }
            allowExcessArguments(allowExcess = true) {
                this._allowExcessArguments = !!allowExcess;
                return this;
            }
            enablePositionalOptions(positional = true) {
                this._enablePositionalOptions = !!positional;
                return this;
            }
            passThroughOptions(passThrough = true) {
                this._passThroughOptions = !!passThrough;
                this._checkForBrokenPassThrough();
                return this;
            }
            _checkForBrokenPassThrough() {
                if (this.parent && this._passThroughOptions && !this.parent._enablePositionalOptions) {
                    throw new Error(`passThroughOptions cannot be used for '${this._name}' without turning on enablePositionalOptions for parent command(s)`);
                }
            }
            storeOptionsAsProperties(storeAsProperties = true) {
                if (this.options.length) {
                    throw new Error("call .storeOptionsAsProperties() before adding options");
                }
                if (Object.keys(this._optionValues).length) {
                    throw new Error("call .storeOptionsAsProperties() before setting option values");
                }
                this._storeOptionsAsProperties = !!storeAsProperties;
                return this;
            }
            getOptionValue(key) {
                if (this._storeOptionsAsProperties) {
                    return this[key];
                }
                return this._optionValues[key];
            }
            setOptionValue(key, value) {
                return this.setOptionValueWithSource(key, value, void 0);
            }
            setOptionValueWithSource(key, value, source) {
                if (this._storeOptionsAsProperties) {
                    this[key] = value;
                }
                else {
                    this._optionValues[key] = value;
                }
                this._optionValueSources[key] = source;
                return this;
            }
            getOptionValueSource(key) {
                return this._optionValueSources[key];
            }
            getOptionValueSourceWithGlobals(key) {
                let source;
                this._getCommandAndAncestors().forEach((cmd) => {
                    if (cmd.getOptionValueSource(key) !== void 0) {
                        source = cmd.getOptionValueSource(key);
                    }
                });
                return source;
            }
            _prepareUserArgs(argv, parseOptions) {
                if (argv !== void 0 && !Array.isArray(argv)) {
                    throw new Error("first parameter to parse must be array or undefined");
                }
                parseOptions = parseOptions || {};
                if (argv === void 0 && parseOptions.from === void 0) {
                    if (process2.versions?.electron) {
                        parseOptions.from = "electron";
                    }
                    const execArgv = process2.execArgv ?? [];
                    if (execArgv.includes("-e") || execArgv.includes("--eval") || execArgv.includes("-p") || execArgv.includes("--print")) {
                        parseOptions.from = "eval";
                    }
                }
                if (argv === void 0) {
                    argv = process2.argv;
                }
                this.rawArgs = argv.slice();
                let userArgs;
                switch (parseOptions.from) {
                    case void 0:
                    case "node":
                        this._scriptPath = argv[1];
                        userArgs = argv.slice(2);
                        break;
                    case "electron":
                        if (process2.defaultApp) {
                            this._scriptPath = argv[1];
                            userArgs = argv.slice(2);
                        }
                        else {
                            userArgs = argv.slice(1);
                        }
                        break;
                    case "user":
                        userArgs = argv.slice(0);
                        break;
                    case "eval":
                        userArgs = argv.slice(1);
                        break;
                    default:
                        throw new Error(`unexpected parse option { from: '${parseOptions.from}' }`);
                }
                if (!this._name && this._scriptPath)
                    this.nameFromFilename(this._scriptPath);
                this._name = this._name || "program";
                return userArgs;
            }
            parse(argv, parseOptions) {
                const userArgs = this._prepareUserArgs(argv, parseOptions);
                this._parseCommand([], userArgs);
                return this;
            }
            async parseAsync(argv, parseOptions) {
                const userArgs = this._prepareUserArgs(argv, parseOptions);
                await this._parseCommand([], userArgs);
                return this;
            }
            _executeSubCommand(subcommand, args) {
                args = args.slice();
                let launchWithNode = false;
                const sourceExt = [".js", ".ts", ".tsx", ".mjs", ".cjs"];
                function findFile(baseDir, baseName) {
                    const localBin = path13.resolve(baseDir, baseName);
                    if (fs9.existsSync(localBin))
                        return localBin;
                    if (sourceExt.includes(path13.extname(baseName)))
                        return void 0;
                    const foundExt = sourceExt.find((ext) => fs9.existsSync(`${localBin}${ext}`));
                    if (foundExt)
                        return `${localBin}${foundExt}`;
                    return void 0;
                }
                this._checkForMissingMandatoryOptions();
                this._checkForConflictingOptions();
                let executableFile = subcommand._executableFile || `${this._name}-${subcommand._name}`;
                let executableDir = this._executableDir || "";
                if (this._scriptPath) {
                    let resolvedScriptPath;
                    try {
                        resolvedScriptPath = fs9.realpathSync(this._scriptPath);
                    }
                    catch (err) {
                        resolvedScriptPath = this._scriptPath;
                    }
                    executableDir = path13.resolve(path13.dirname(resolvedScriptPath), executableDir);
                }
                if (executableDir) {
                    let localFile = findFile(executableDir, executableFile);
                    if (!localFile && !subcommand._executableFile && this._scriptPath) {
                        const legacyName = path13.basename(this._scriptPath, path13.extname(this._scriptPath));
                        if (legacyName !== this._name) {
                            localFile = findFile(executableDir, `${legacyName}-${subcommand._name}`);
                        }
                    }
                    executableFile = localFile || executableFile;
                }
                launchWithNode = sourceExt.includes(path13.extname(executableFile));
                let proc;
                if (process2.platform !== "win32") {
                    if (launchWithNode) {
                        args.unshift(executableFile);
                        args = incrementNodeInspectorPort(process2.execArgv).concat(args);
                        proc = childProcess.spawn(process2.argv[0], args, { stdio: "inherit" });
                    }
                    else {
                        proc = childProcess.spawn(executableFile, args, { stdio: "inherit" });
                    }
                }
                else {
                    args.unshift(executableFile);
                    args = incrementNodeInspectorPort(process2.execArgv).concat(args);
                    proc = childProcess.spawn(process2.execPath, args, { stdio: "inherit" });
                }
                if (!proc.killed) {
                    const signals = ["SIGUSR1", "SIGUSR2", "SIGTERM", "SIGINT", "SIGHUP"];
                    signals.forEach((signal) => {
                        process2.on(signal, () => {
                            if (proc.killed === false && proc.exitCode === null) {
                                proc.kill(signal);
                            }
                        });
                    });
                }
                const exitCallback = this._exitCallback;
                proc.on("close", (code) => {
                    code = code ?? 1;
                    if (!exitCallback) {
                        process2.exit(code);
                    }
                    else {
                        exitCallback(new CommanderError2(code, "commander.executeSubCommandAsync", "(close)"));
                    }
                });
                proc.on("error", (err) => {
                    if (err.code === "ENOENT") {
                        const executableDirMessage = executableDir ? `searched for local subcommand relative to directory '${executableDir}'` : "no directory for search for local subcommand, use .executableDir() to supply a custom directory";
                        const executableMissing = `'${executableFile}' does not exist
 - if '${subcommand._name}' is not meant to be an executable command, remove description parameter from '.command()' and use '.description()' instead
 - if the default executable name is not suitable, use the executableFile option to supply a custom name or path
 - ${executableDirMessage}`;
                        throw new Error(executableMissing);
                    }
                    else if (err.code === "EACCES") {
                        throw new Error(`'${executableFile}' not executable`);
                    }
                    if (!exitCallback) {
                        process2.exit(1);
                    }
                    else {
                        const wrappedError = new CommanderError2(1, "commander.executeSubCommandAsync", "(error)");
                        wrappedError.nestedError = err;
                        exitCallback(wrappedError);
                    }
                });
                this.runningCommand = proc;
            }
            _dispatchSubcommand(commandName, operands, unknown) {
                const subCommand = this._findCommand(commandName);
                if (!subCommand)
                    this.help({ error: true });
                let promiseChain;
                promiseChain = this._chainOrCallSubCommandHook(promiseChain, subCommand, "preSubcommand");
                promiseChain = this._chainOrCall(promiseChain, () => {
                    if (subCommand._executableHandler) {
                        this._executeSubCommand(subCommand, operands.concat(unknown));
                    }
                    else {
                        return subCommand._parseCommand(operands, unknown);
                    }
                });
                return promiseChain;
            }
            _dispatchHelpCommand(subcommandName) {
                if (!subcommandName) {
                    this.help();
                }
                const subCommand = this._findCommand(subcommandName);
                if (subCommand && !subCommand._executableHandler) {
                    subCommand.help();
                }
                return this._dispatchSubcommand(subcommandName, [], [this._getHelpOption()?.long ?? this._getHelpOption()?.short ?? "--help"]);
            }
            _checkNumberOfArguments() {
                this.registeredArguments.forEach((arg, i) => {
                    if (arg.required && this.args[i] == null) {
                        this.missingArgument(arg.name());
                    }
                });
                if (this.registeredArguments.length > 0 && this.registeredArguments[this.registeredArguments.length - 1].variadic) {
                    return;
                }
                if (this.args.length > this.registeredArguments.length) {
                    this._excessArguments(this.args);
                }
            }
            _processArguments() {
                const myParseArg = (argument, value, previous) => {
                    let parsedValue = value;
                    if (value !== null && argument.parseArg) {
                        const invalidValueMessage = `error: command-argument value '${value}' is invalid for argument '${argument.name()}'.`;
                        parsedValue = this._callParseArg(argument, value, previous, invalidValueMessage);
                    }
                    return parsedValue;
                };
                this._checkNumberOfArguments();
                const processedArgs = [];
                this.registeredArguments.forEach((declaredArg, index) => {
                    let value = declaredArg.defaultValue;
                    if (declaredArg.variadic) {
                        if (index < this.args.length) {
                            value = this.args.slice(index);
                            if (declaredArg.parseArg) {
                                value = value.reduce((processed, v) => {
                                    return myParseArg(declaredArg, v, processed);
                                }, declaredArg.defaultValue);
                            }
                        }
                        else if (value === void 0) {
                            value = [];
                        }
                    }
                    else if (index < this.args.length) {
                        value = this.args[index];
                        if (declaredArg.parseArg) {
                            value = myParseArg(declaredArg, value, declaredArg.defaultValue);
                        }
                    }
                    processedArgs[index] = value;
                });
                this.processedArgs = processedArgs;
            }
            _chainOrCall(promise, fn) {
                if (promise && promise.then && typeof promise.then === "function") {
                    return promise.then(() => fn());
                }
                return fn();
            }
            _chainOrCallHooks(promise, event) {
                let result = promise;
                const hooks = [];
                this._getCommandAndAncestors().reverse().filter((cmd) => cmd._lifeCycleHooks[event] !== void 0).forEach((hookedCommand) => {
                    hookedCommand._lifeCycleHooks[event].forEach((callback) => {
                        hooks.push({ hookedCommand, callback });
                    });
                });
                if (event === "postAction") {
                    hooks.reverse();
                }
                hooks.forEach((hookDetail) => {
                    result = this._chainOrCall(result, () => {
                        return hookDetail.callback(hookDetail.hookedCommand, this);
                    });
                });
                return result;
            }
            _chainOrCallSubCommandHook(promise, subCommand, event) {
                let result = promise;
                if (this._lifeCycleHooks[event] !== void 0) {
                    this._lifeCycleHooks[event].forEach((hook) => {
                        result = this._chainOrCall(result, () => {
                            return hook(this, subCommand);
                        });
                    });
                }
                return result;
            }
            _parseCommand(operands, unknown) {
                const parsed = this.parseOptions(unknown);
                this._parseOptionsEnv();
                this._parseOptionsImplied();
                operands = operands.concat(parsed.operands);
                unknown = parsed.unknown;
                this.args = operands.concat(unknown);
                if (operands && this._findCommand(operands[0])) {
                    return this._dispatchSubcommand(operands[0], operands.slice(1), unknown);
                }
                if (this._getHelpCommand() && operands[0] === this._getHelpCommand().name()) {
                    return this._dispatchHelpCommand(operands[1]);
                }
                if (this._defaultCommandName) {
                    this._outputHelpIfRequested(unknown);
                    return this._dispatchSubcommand(this._defaultCommandName, operands, unknown);
                }
                if (this.commands.length && this.args.length === 0 && !this._actionHandler && !this._defaultCommandName) {
                    this.help({ error: true });
                }
                this._outputHelpIfRequested(parsed.unknown);
                this._checkForMissingMandatoryOptions();
                this._checkForConflictingOptions();
                const checkForUnknownOptions = () => {
                    if (parsed.unknown.length > 0) {
                        this.unknownOption(parsed.unknown[0]);
                    }
                };
                const commandEvent = `command:${this.name()}`;
                if (this._actionHandler) {
                    checkForUnknownOptions();
                    this._processArguments();
                    let promiseChain;
                    promiseChain = this._chainOrCallHooks(promiseChain, "preAction");
                    promiseChain = this._chainOrCall(promiseChain, () => this._actionHandler(this.processedArgs));
                    if (this.parent) {
                        promiseChain = this._chainOrCall(promiseChain, () => {
                            this.parent.emit(commandEvent, operands, unknown);
                        });
                    }
                    promiseChain = this._chainOrCallHooks(promiseChain, "postAction");
                    return promiseChain;
                }
                if (this.parent && this.parent.listenerCount(commandEvent)) {
                    checkForUnknownOptions();
                    this._processArguments();
                    this.parent.emit(commandEvent, operands, unknown);
                }
                else if (operands.length) {
                    if (this._findCommand("*")) {
                        return this._dispatchSubcommand("*", operands, unknown);
                    }
                    if (this.listenerCount("command:*")) {
                        this.emit("command:*", operands, unknown);
                    }
                    else if (this.commands.length) {
                        this.unknownCommand();
                    }
                    else {
                        checkForUnknownOptions();
                        this._processArguments();
                    }
                }
                else if (this.commands.length) {
                    checkForUnknownOptions();
                    this.help({ error: true });
                }
                else {
                    checkForUnknownOptions();
                    this._processArguments();
                }
            }
            _findCommand(name) {
                if (!name)
                    return void 0;
                return this.commands.find((cmd) => cmd._name === name || cmd._aliases.includes(name));
            }
            _findOption(arg) {
                return this.options.find((option) => option.is(arg));
            }
            _checkForMissingMandatoryOptions() {
                this._getCommandAndAncestors().forEach((cmd) => {
                    cmd.options.forEach((anOption) => {
                        if (anOption.mandatory && cmd.getOptionValue(anOption.attributeName()) === void 0) {
                            cmd.missingMandatoryOptionValue(anOption);
                        }
                    });
                });
            }
            _checkForConflictingLocalOptions() {
                const definedNonDefaultOptions = this.options.filter((option) => {
                    const optionKey = option.attributeName();
                    if (this.getOptionValue(optionKey) === void 0) {
                        return false;
                    }
                    return this.getOptionValueSource(optionKey) !== "default";
                });
                const optionsWithConflicting = definedNonDefaultOptions.filter((option) => option.conflictsWith.length > 0);
                optionsWithConflicting.forEach((option) => {
                    const conflictingAndDefined = definedNonDefaultOptions.find((defined) => option.conflictsWith.includes(defined.attributeName()));
                    if (conflictingAndDefined) {
                        this._conflictingOption(option, conflictingAndDefined);
                    }
                });
            }
            _checkForConflictingOptions() {
                this._getCommandAndAncestors().forEach((cmd) => {
                    cmd._checkForConflictingLocalOptions();
                });
            }
            parseOptions(argv) {
                const operands = [];
                const unknown = [];
                let dest = operands;
                const args = argv.slice();
                function maybeOption(arg) {
                    return arg.length > 1 && arg[0] === "-";
                }
                let activeVariadicOption = null;
                while (args.length) {
                    const arg = args.shift();
                    if (arg === "--") {
                        if (dest === unknown)
                            dest.push(arg);
                        dest.push(...args);
                        break;
                    }
                    if (activeVariadicOption && !maybeOption(arg)) {
                        this.emit(`option:${activeVariadicOption.name()}`, arg);
                        continue;
                    }
                    activeVariadicOption = null;
                    if (maybeOption(arg)) {
                        const option = this._findOption(arg);
                        if (option) {
                            if (option.required) {
                                const value = args.shift();
                                if (value === void 0)
                                    this.optionMissingArgument(option);
                                this.emit(`option:${option.name()}`, value);
                            }
                            else if (option.optional) {
                                let value = null;
                                if (args.length > 0 && !maybeOption(args[0])) {
                                    value = args.shift();
                                }
                                this.emit(`option:${option.name()}`, value);
                            }
                            else {
                                this.emit(`option:${option.name()}`);
                            }
                            activeVariadicOption = option.variadic ? option : null;
                            continue;
                        }
                    }
                    if (arg.length > 2 && arg[0] === "-" && arg[1] !== "-") {
                        const option = this._findOption(`-${arg[1]}`);
                        if (option) {
                            if (option.required || option.optional && this._combineFlagAndOptionalValue) {
                                this.emit(`option:${option.name()}`, arg.slice(2));
                            }
                            else {
                                this.emit(`option:${option.name()}`);
                                args.unshift(`-${arg.slice(2)}`);
                            }
                            continue;
                        }
                    }
                    if (/^--[^=]+=/.test(arg)) {
                        const index = arg.indexOf("=");
                        const option = this._findOption(arg.slice(0, index));
                        if (option && (option.required || option.optional)) {
                            this.emit(`option:${option.name()}`, arg.slice(index + 1));
                            continue;
                        }
                    }
                    if (maybeOption(arg)) {
                        dest = unknown;
                    }
                    if ((this._enablePositionalOptions || this._passThroughOptions) && operands.length === 0 && unknown.length === 0) {
                        if (this._findCommand(arg)) {
                            operands.push(arg);
                            if (args.length > 0)
                                unknown.push(...args);
                            break;
                        }
                        else if (this._getHelpCommand() && arg === this._getHelpCommand().name()) {
                            operands.push(arg);
                            if (args.length > 0)
                                operands.push(...args);
                            break;
                        }
                        else if (this._defaultCommandName) {
                            unknown.push(arg);
                            if (args.length > 0)
                                unknown.push(...args);
                            break;
                        }
                    }
                    if (this._passThroughOptions) {
                        dest.push(arg);
                        if (args.length > 0)
                            dest.push(...args);
                        break;
                    }
                    dest.push(arg);
                }
                return { operands, unknown };
            }
            opts() {
                if (this._storeOptionsAsProperties) {
                    const result = {};
                    const len = this.options.length;
                    for (let i = 0; i < len; i++) {
                        const key = this.options[i].attributeName();
                        result[key] = key === this._versionOptionName ? this._version : this[key];
                    }
                    return result;
                }
                return this._optionValues;
            }
            optsWithGlobals() {
                return this._getCommandAndAncestors().reduce((combinedOptions, cmd) => Object.assign(combinedOptions, cmd.opts()), {});
            }
            error(message, errorOptions) {
                this._outputConfiguration.outputError(`${message}
`, this._outputConfiguration.writeErr);
                if (typeof this._showHelpAfterError === "string") {
                    this._outputConfiguration.writeErr(`${this._showHelpAfterError}
`);
                }
                else if (this._showHelpAfterError) {
                    this._outputConfiguration.writeErr("\n");
                    this.outputHelp({ error: true });
                }
                const config = errorOptions || {};
                const exitCode = config.exitCode || 1;
                const code = config.code || "commander.error";
                this._exit(exitCode, code, message);
            }
            _parseOptionsEnv() {
                this.options.forEach((option) => {
                    if (option.envVar && option.envVar in process2.env) {
                        const optionKey = option.attributeName();
                        if (this.getOptionValue(optionKey) === void 0 || ["default", "config", "env"].includes(this.getOptionValueSource(optionKey))) {
                            if (option.required || option.optional) {
                                this.emit(`optionEnv:${option.name()}`, process2.env[option.envVar]);
                            }
                            else {
                                this.emit(`optionEnv:${option.name()}`);
                            }
                        }
                    }
                });
            }
            _parseOptionsImplied() {
                const dualHelper = new DualOptions(this.options);
                const hasCustomOptionValue = (optionKey) => {
                    return this.getOptionValue(optionKey) !== void 0 && !["default", "implied"].includes(this.getOptionValueSource(optionKey));
                };
                this.options.filter((option) => option.implied !== void 0 && hasCustomOptionValue(option.attributeName()) && dualHelper.valueFromOption(this.getOptionValue(option.attributeName()), option)).forEach((option) => {
                    Object.keys(option.implied).filter((impliedKey) => !hasCustomOptionValue(impliedKey)).forEach((impliedKey) => {
                        this.setOptionValueWithSource(impliedKey, option.implied[impliedKey], "implied");
                    });
                });
            }
            missingArgument(name) {
                const message = `error: missing required argument '${name}'`;
                this.error(message, { code: "commander.missingArgument" });
            }
            optionMissingArgument(option) {
                const message = `error: option '${option.flags}' argument missing`;
                this.error(message, { code: "commander.optionMissingArgument" });
            }
            missingMandatoryOptionValue(option) {
                const message = `error: required option '${option.flags}' not specified`;
                this.error(message, { code: "commander.missingMandatoryOptionValue" });
            }
            _conflictingOption(option, conflictingOption) {
                const findBestOptionFromValue = (option2) => {
                    const optionKey = option2.attributeName();
                    const optionValue = this.getOptionValue(optionKey);
                    const negativeOption = this.options.find((target) => target.negate && optionKey === target.attributeName());
                    const positiveOption = this.options.find((target) => !target.negate && optionKey === target.attributeName());
                    if (negativeOption && (negativeOption.presetArg === void 0 && optionValue === false || negativeOption.presetArg !== void 0 && optionValue === negativeOption.presetArg)) {
                        return negativeOption;
                    }
                    return positiveOption || option2;
                };
                const getErrorMessage = (option2) => {
                    const bestOption = findBestOptionFromValue(option2);
                    const optionKey = bestOption.attributeName();
                    const source = this.getOptionValueSource(optionKey);
                    if (source === "env") {
                        return `environment variable '${bestOption.envVar}'`;
                    }
                    return `option '${bestOption.flags}'`;
                };
                const message = `error: ${getErrorMessage(option)} cannot be used with ${getErrorMessage(conflictingOption)}`;
                this.error(message, { code: "commander.conflictingOption" });
            }
            unknownOption(flag) {
                if (this._allowUnknownOption)
                    return;
                let suggestion = "";
                if (flag.startsWith("--") && this._showSuggestionAfterError) {
                    let candidateFlags = [];
                    let command = this;
                    do {
                        const moreFlags = command.createHelp().visibleOptions(command).filter((option) => option.long).map((option) => option.long);
                        candidateFlags = candidateFlags.concat(moreFlags);
                        command = command.parent;
                    } while (command && !command._enablePositionalOptions);
                    suggestion = suggestSimilar(flag, candidateFlags);
                }
                const message = `error: unknown option '${flag}'${suggestion}`;
                this.error(message, { code: "commander.unknownOption" });
            }
            _excessArguments(receivedArgs) {
                if (this._allowExcessArguments)
                    return;
                const expected = this.registeredArguments.length;
                const s = expected === 1 ? "" : "s";
                const forSubcommand = this.parent ? ` for '${this.name()}'` : "";
                const message = `error: too many arguments${forSubcommand}. Expected ${expected} argument${s} but got ${receivedArgs.length}.`;
                this.error(message, { code: "commander.excessArguments" });
            }
            unknownCommand() {
                const unknownName = this.args[0];
                let suggestion = "";
                if (this._showSuggestionAfterError) {
                    const candidateNames = [];
                    this.createHelp().visibleCommands(this).forEach((command) => {
                        candidateNames.push(command.name());
                        if (command.alias())
                            candidateNames.push(command.alias());
                    });
                    suggestion = suggestSimilar(unknownName, candidateNames);
                }
                const message = `error: unknown command '${unknownName}'${suggestion}`;
                this.error(message, { code: "commander.unknownCommand" });
            }
            version(str, flags, description) {
                if (str === void 0)
                    return this._version;
                this._version = str;
                flags = flags || "-V, --version";
                description = description || "output the version number";
                const versionOption = this.createOption(flags, description);
                this._versionOptionName = versionOption.attributeName();
                this._registerOption(versionOption);
                this.on("option:" + versionOption.name(), () => {
                    this._outputConfiguration.writeOut(`${str}
`);
                    this._exit(0, "commander.version", str);
                });
                return this;
            }
            description(str, argsDescription) {
                if (str === void 0 && argsDescription === void 0)
                    return this._description;
                this._description = str;
                if (argsDescription) {
                    this._argsDescription = argsDescription;
                }
                return this;
            }
            summary(str) {
                if (str === void 0)
                    return this._summary;
                this._summary = str;
                return this;
            }
            alias(alias) {
                if (alias === void 0)
                    return this._aliases[0];
                let command = this;
                if (this.commands.length !== 0 && this.commands[this.commands.length - 1]._executableHandler) {
                    command = this.commands[this.commands.length - 1];
                }
                if (alias === command._name)
                    throw new Error("Command alias can't be the same as its name");
                const matchingCommand = this.parent?._findCommand(alias);
                if (matchingCommand) {
                    const existingCmd = [matchingCommand.name()].concat(matchingCommand.aliases()).join("|");
                    throw new Error(`cannot add alias '${alias}' to command '${this.name()}' as already have command '${existingCmd}'`);
                }
                command._aliases.push(alias);
                return this;
            }
            aliases(aliases) {
                if (aliases === void 0)
                    return this._aliases;
                aliases.forEach((alias) => this.alias(alias));
                return this;
            }
            usage(str) {
                if (str === void 0) {
                    if (this._usage)
                        return this._usage;
                    const args = this.registeredArguments.map((arg) => {
                        return humanReadableArgName(arg);
                    });
                    return [].concat(this.options.length || this._helpOption !== null ? "[options]" : [], this.commands.length ? "[command]" : [], this.registeredArguments.length ? args : []).join(" ");
                }
                this._usage = str;
                return this;
            }
            name(str) {
                if (str === void 0)
                    return this._name;
                this._name = str;
                return this;
            }
            nameFromFilename(filename) {
                this._name = path13.basename(filename, path13.extname(filename));
                return this;
            }
            executableDir(path14) {
                if (path14 === void 0)
                    return this._executableDir;
                this._executableDir = path14;
                return this;
            }
            helpInformation(contextOptions) {
                const helper = this.createHelp();
                if (helper.helpWidth === void 0) {
                    helper.helpWidth = contextOptions && contextOptions.error ? this._outputConfiguration.getErrHelpWidth() : this._outputConfiguration.getOutHelpWidth();
                }
                return helper.formatHelp(this, helper);
            }
            _getHelpContext(contextOptions) {
                contextOptions = contextOptions || {};
                const context = { error: !!contextOptions.error };
                let write;
                if (context.error) {
                    write = (arg) => this._outputConfiguration.writeErr(arg);
                }
                else {
                    write = (arg) => this._outputConfiguration.writeOut(arg);
                }
                context.write = contextOptions.write || write;
                context.command = this;
                return context;
            }
            outputHelp(contextOptions) {
                let deprecatedCallback;
                if (typeof contextOptions === "function") {
                    deprecatedCallback = contextOptions;
                    contextOptions = void 0;
                }
                const context = this._getHelpContext(contextOptions);
                this._getCommandAndAncestors().reverse().forEach((command) => command.emit("beforeAllHelp", context));
                this.emit("beforeHelp", context);
                let helpInformation = this.helpInformation(context);
                if (deprecatedCallback) {
                    helpInformation = deprecatedCallback(helpInformation);
                    if (typeof helpInformation !== "string" && !Buffer.isBuffer(helpInformation)) {
                        throw new Error("outputHelp callback must return a string or a Buffer");
                    }
                }
                context.write(helpInformation);
                if (this._getHelpOption()?.long) {
                    this.emit(this._getHelpOption().long);
                }
                this.emit("afterHelp", context);
                this._getCommandAndAncestors().forEach((command) => command.emit("afterAllHelp", context));
            }
            helpOption(flags, description) {
                if (typeof flags === "boolean") {
                    if (flags) {
                        this._helpOption = this._helpOption ?? void 0;
                    }
                    else {
                        this._helpOption = null;
                    }
                    return this;
                }
                flags = flags ?? "-h, --help";
                description = description ?? "display help for command";
                this._helpOption = this.createOption(flags, description);
                return this;
            }
            _getHelpOption() {
                if (this._helpOption === void 0) {
                    this.helpOption(void 0, void 0);
                }
                return this._helpOption;
            }
            addHelpOption(option) {
                this._helpOption = option;
                return this;
            }
            help(contextOptions) {
                this.outputHelp(contextOptions);
                let exitCode = process2.exitCode || 0;
                if (exitCode === 0 && contextOptions && typeof contextOptions !== "function" && contextOptions.error) {
                    exitCode = 1;
                }
                this._exit(exitCode, "commander.help", "(outputHelp)");
            }
            addHelpText(position, text) {
                const allowedValues = ["beforeAll", "before", "after", "afterAll"];
                if (!allowedValues.includes(position)) {
                    throw new Error(`Unexpected value for position to addHelpText.
Expecting one of '${allowedValues.join("', '")}'`);
                }
                const helpEvent = `${position}Help`;
                this.on(helpEvent, (context) => {
                    let helpStr;
                    if (typeof text === "function") {
                        helpStr = text({ error: context.error, command: context.command });
                    }
                    else {
                        helpStr = text;
                    }
                    if (helpStr) {
                        context.write(`${helpStr}
`);
                    }
                });
                return this;
            }
            _outputHelpIfRequested(args) {
                const helpOption = this._getHelpOption();
                const helpRequested = helpOption && args.find((arg) => helpOption.is(arg));
                if (helpRequested) {
                    this.outputHelp();
                    this._exit(0, "commander.helpDisplayed", "(outputHelp)");
                }
            }
        };
        function incrementNodeInspectorPort(args) {
            return args.map((arg) => {
                if (!arg.startsWith("--inspect")) {
                    return arg;
                }
                let debugOption;
                let debugHost = "127.0.0.1";
                let debugPort = "9229";
                let match;
                if ((match = arg.match(/^(--inspect(-brk)?)$/)) !== null) {
                    debugOption = match[1];
                }
                else if ((match = arg.match(/^(--inspect(-brk|-port)?)=([^:]+)$/)) !== null) {
                    debugOption = match[1];
                    if (/^\d+$/.test(match[3])) {
                        debugPort = match[3];
                    }
                    else {
                        debugHost = match[3];
                    }
                }
                else if ((match = arg.match(/^(--inspect(-brk|-port)?)=([^:]+):(\d+)$/)) !== null) {
                    debugOption = match[1];
                    debugHost = match[3];
                    debugPort = match[4];
                }
                if (debugOption && debugPort !== "0") {
                    return `${debugOption}=${debugHost}:${parseInt(debugPort) + 1}`;
                }
                return arg;
            });
        }
        exports.Command = Command2;
    }
});
var require_commander = __commonJS({
    "node_modules/commander/index.js"(exports) {
        "use strict";
        var { Argument: Argument2 } = require_argument();
        var { Command: Command2 } = require_command();
        var { CommanderError: CommanderError2, InvalidArgumentError: InvalidArgumentError2 } = require_error();
        var { Help: Help2 } = require_help();
        var { Option: Option2 } = require_option();
        exports.program = new Command2();
        exports.createCommand = (name) => new Command2(name);
        exports.createOption = (flags, description) => new Option2(flags, description);
        exports.createArgument = (name, description) => new Argument2(name, description);
        exports.Command = Command2;
        exports.Option = Option2;
        exports.Argument = Argument2;
        exports.Help = Help2;
        exports.CommanderError = CommanderError2;
        exports.InvalidArgumentError = InvalidArgumentError2;
        exports.InvalidOptionArgumentError = InvalidArgumentError2;
    }
});
var require_ignore = __commonJS({
    "node_modules/ignore/index.js"(exports, module) {
        "use strict";
        function makeArray(subject) {
            return Array.isArray(subject) ? subject : [subject];
        }
        var UNDEFINED = void 0;
        var EMPTY = "";
        var SPACE = " ";
        var ESCAPE = "\\";
        var REGEX_LITERAL_SPECIAL = /[.*+?()[\]{}^$|\\/]/;
        var REGEX_TEST_BLANK_LINE = /^ +$/;
        var REGEX_INVALID_TRAILING_BACKSLASH = /(?:[^\\]|^)\\$/;
        var REGEX_REPLACE_LEADING_EXCAPED_EXCLAMATION = /^\\!/;
        var REGEX_REPLACE_LEADING_EXCAPED_HASH = /^\\#/;
        var REGEX_SPLITALL_CRLF = /\r?\n/g;
        var DOUBLE_SLASH = "//";
        var SLASH_CODE = 47;
        var DOT_CODE = 46;
        var SLASH = "/";
        var TMP_KEY_IGNORE = "node-ignore";
        if (typeof Symbol !== "undefined") {
            TMP_KEY_IGNORE = Symbol.for("node-ignore");
        }
        var KEY_IGNORE = TMP_KEY_IGNORE;
        var define = (object, key, value) => {
            Object.defineProperty(object, key, { value });
            return value;
        };
        var RETURN_FALSE = () => false;
        var cleanRangeBackSlash = (slashes) => {
            const { length } = slashes;
            return slashes.slice(0, length - length % 2);
        };
        var POSIX_CLASSES = {
            alnum: "0-9A-Za-z",
            alpha: "A-Za-z",
            blank: " \\t",
            cntrl: "\\x00-\\x1f\\x7f",
            digit: "0-9",
            graph: "!-.0-~",
            lower: "a-z",
            print: " -.0-~",
            punct: "!-.:-@\\[-`{-~",
            space: " \\t\\n\\r",
            upper: "A-Z",
            xdigit: "0-9A-Fa-f"
        };
        var CLASS_MEMBERS_TO_ESCAPE = "\\]^-[";
        var escapeMember = (char) => CLASS_MEMBERS_TO_ESCAPE.indexOf(char) < 0 ? char : ESCAPE + char;
        var NON_SLASH = "(?!\\/)";
        var classSource = (negated, body) => {
            if (negated) {
                return `[^\\/${body}]`;
            }
            const source = `[${body}]`;
            return new RegExp(source).test("/") ? NON_SLASH + source : source;
        };
        var scanBracket = (pattern, start) => {
            const { length } = pattern;
            let index = start + 1;
            let negated = EMPTY;
            const lead = pattern[index];
            if (lead === "!" || lead === "^") {
                negated = "^";
                index++;
            }
            let body = EMPTY;
            let prev = EMPTY;
            for (;;) {
                const char = pattern[index];
                if (char === UNDEFINED) {
                    return null;
                }
                if (char === ESCAPE) {
                    const escaped = pattern[index + 1];
                    if (escaped === UNDEFINED) {
                        return null;
                    }
                    body += escapeMember(escaped);
                    prev = escaped;
                    index++;
                }
                else if (char === "-" && prev && index + 1 < length && pattern[index + 1] !== "]") {
                    index++;
                    let to = pattern[index];
                    if (to === ESCAPE) {
                        to = pattern[index += 1];
                    }
                    if (prev <= to) {
                        body += `-${escapeMember(to)}`;
                    }
                    prev = EMPTY;
                }
                else if (char === "[" && pattern[index + 1] === ":") {
                    const nameStart = index + 2;
                    let end = nameStart;
                    while (end < length && pattern[end] !== "]") {
                        end++;
                    }
                    if (end === length) {
                        return null;
                    }
                    if (end > nameStart && pattern[end - 1] === ":") {
                        const expanded = POSIX_CLASSES[pattern.slice(nameStart, end - 1)];
                        if (expanded === UNDEFINED) {
                            return null;
                        }
                        body += expanded;
                        prev = EMPTY;
                        index = end;
                    }
                    else {
                        body += escapeMember("[");
                        prev = "[";
                        index = nameStart - 2;
                    }
                }
                else {
                    body += escapeMember(char);
                    prev = char;
                }
                index++;
                if (pattern[index] === "]") {
                    return {
                        end: index,
                        source: classSource(negated, body)
                    };
                }
            }
        };
        var NEVER_MATCH = "[]";
        var PLACEHOLDER = "\0";
        var REGEX_RESTORE_PLACEHOLDER = new RegExp(`${PLACEHOLDER}(\\d+)${PLACEHOLDER}`, "g");
        var TRAILING_WILDCARD = "";
        var extractBrackets = (pattern) => {
            const sources = [];
            const hold = (source) => `${PLACEHOLDER}${sources.push(source) - 1}${PLACEHOLDER}`;
            const { length } = pattern;
            let out = EMPTY;
            let index = 0;
            while (index < length) {
                const char = pattern[index];
                if (char === ESCAPE) {
                    const escaped = pattern[index + 1];
                    if (escaped === "*" || escaped === "[" || escaped === SPACE || escaped === ESCAPE) {
                        out += pattern.slice(index, index + 2);
                    }
                    else {
                        out += hold(REGEX_LITERAL_SPECIAL.test(escaped) ? ESCAPE + escaped : escaped);
                    }
                    index += 2;
                }
                else if (char === PLACEHOLDER) {
                    out += hold(`[${PLACEHOLDER}]`);
                    index++;
                }
                else if (char === "[") {
                    const scanned = scanBracket(pattern, index);
                    if (scanned === null) {
                        out += hold(NEVER_MATCH);
                        index = length;
                    }
                    else {
                        out += hold(scanned.source);
                        index = scanned.end + 1;
                    }
                }
                else {
                    out += char;
                    index++;
                }
            }
            return {
                source: out,
                sources
            };
        };
        var DIRECT = null;
        var REGEX_INNER_SLASH = /\/(?!$)/;
        var REPLACERS = [
            [
                /^\uFEFF/,
                () => EMPTY,
                "\uFEFF"
            ],
            [
                /[\r\n]+$/,
                () => EMPTY
            ],
            [
                /((?:\\\\)*?)(\\? +)$/,
                (_, m1, m2) => m1 + (m2.indexOf("\\") === 0 ? SPACE : EMPTY)
            ],
            [
                /(\\+?) /g,
                (_, m1) => {
                    const { length } = m1;
                    return m1.slice(0, length - length % 2) + SPACE;
                }
            ],
            [
                /[\\$.|*+(){^]/g,
                (match) => `\\${match}`
            ],
            [
                /(?!\\)\?/g,
                () => "[^/]",
                "?"
            ],
            [
                /^\//,
                () => "^",
                SLASH
            ],
            [
                /\//g,
                () => "\\/",
                SLASH
            ],
            [
                /^\^*(?:\\\*\\\*\\\/)+/,
                () => "^(?:.*\\/)?",
                "*"
            ],
            [
                DIRECT,
                (source, pattern) => {
                    if (!source || source[0] === "^") {
                        return source;
                    }
                    const anchor = !REGEX_INNER_SLASH.test(pattern) ? "(?:^|\\/)" : "^";
                    return anchor + source;
                }
            ],
            [
                /\\\/\\\*\\\*(?=\\\/|$)/g,
                (_, index, str) => index + 6 < str.length ? str.slice(index + 6) === "\\/" ? "(?:\\/[^\\/]+)+" : "(?:\\/[^\\/]+)*" : "\\/.+",
                "*"
            ],
            [
                /(^|[^\\]+)(\\\*)+(?=.+)/g,
                (_, p1, p2) => {
                    const unescaped = p2.replace(/\\\*/g, "[^\\/]*");
                    return p1 + unescaped;
                },
                "*"
            ],
            [
                /(^|[^\\])((?:\\\\)*)\\\*$/,
                (match, p1, p2) => (p2.length / 2 % 2 === 0 ? p1 + p2 + TRAILING_WILDCARD : match),
                "*"
            ],
            [
                /\\\\\\(?=[$.|*+(){^])/g,
                () => ESCAPE,
                ESCAPE + ESCAPE
            ],
            [
                /\\\\/g,
                () => ESCAPE,
                ESCAPE + ESCAPE
            ],
            [
                /\\\[([^\]/]*?)(\\*)($|\])/g,
                (match, range, endEscape, close) => `\\[${range}${cleanRangeBackSlash(endEscape)}${close}`,
                "["
            ],
            [
                DIRECT,
                (source) => {
                    const last = source[source.length - 1];
                    if (!last || last === TRAILING_WILDCARD) {
                        return source;
                    }
                    return last === SLASH ? `${source}$` : `${source}(?=$|\\/$)`;
                }
            ]
        ];
        var REGEX_REPLACE_TRAILING_WILDCARD = /(^|\\\/)?\uE000$/;
        var MODE_IGNORE = "regex";
        var MODE_CHECK_IGNORE = "checkRegex";
        var UNDERSCORE = "_";
        var TRAILING_WILD_CARD_REPLACERS = {
            [MODE_IGNORE](_, p1) {
                const prefix = p1 ? `${p1}[^/]+` : "[^/]*";
                return `${prefix}(?=$|\\/$)`;
            },
            [MODE_CHECK_IGNORE](_, p1) {
                const prefix = p1 ? `${p1}[^/]*` : "[^/]*";
                return `${prefix}(?=$|\\/$)`;
            }
        };
        var WILDCARD = "[^\\/]*";
        var pinWildcards = (source) => {
            if (source.indexOf(WILDCARD) < 0) {
                return source;
            }
            const tokens = [];
            const { length } = source;
            let index = 0;
            while (index < length) {
                const char = source[index];
                if (source.startsWith(WILDCARD, index)) {
                    tokens.push({ wildcard: true });
                    index += WILDCARD.length;
                }
                else if (char === "[") {
                    let end = index + 1;
                    if (source[end] === "^") {
                        end++;
                    }
                    if (source[end] === "]") {
                        end++;
                    }
                    while (end < length && source[end] !== "]") {
                        end += source[end] === ESCAPE ? 2 : 1;
                    }
                    end++;
                    tokens.push({ single: source.slice(index, end) });
                    index = end;
                }
                else if (char === ESCAPE) {
                    tokens.push({ single: source.slice(index, index + 2) });
                    index += 2;
                }
                else if (char === "(") {
                    let depth = 0;
                    let end = index;
                    do {
                        if (source[end] === ESCAPE) {
                            end++;
                        }
                        else if (source[end] === "(") {
                            depth++;
                        }
                        else if (source[end] === ")") {
                            depth--;
                        }
                        end++;
                    } while (end < length && depth > 0);
                    if ("*+?".indexOf(source[end]) >= 0) {
                        end++;
                    }
                    tokens.push({ boundary: source.slice(index, end) });
                    index = end;
                }
                else if (char === "^" || char === "$") {
                    tokens.push({ boundary: char });
                    index++;
                }
                else {
                    tokens.push({ single: char });
                    index++;
                }
            }
            let out = EMPTY;
            let run = [];
            const flush = () => {
                let lastWildcard;
                run.forEach((token, at) => {
                    if (token.wildcard) {
                        lastWildcard = at;
                    }
                });
                run.forEach((token, at) => {
                    if (!token.wildcard) {
                        out += token.single;
                        return;
                    }
                    out += at === lastWildcard ? WILDCARD : `(?:(?!${run[at + 1].single})[^\\/])*`;
                });
                run = [];
            };
            tokens.forEach((token) => {
                if (token.boundary === void 0) {
                    run.push(token);
                    return;
                }
                flush();
                out += token.boundary;
            });
            flush();
            return out;
        };
        var makeRegexPrefix = (pattern) => {
            const { source, sources } = extractBrackets(pattern);
            const replaced = REPLACERS.reduce((prev, [matcher, replacer, required]) => {
                if (matcher === DIRECT) {
                    return replacer(prev, pattern);
                }
                if (required !== UNDEFINED && prev.indexOf(required) < 0) {
                    return prev;
                }
                return matcher.test(prev) ? prev.replace(matcher, replacer.bind(pattern)) : prev;
            }, source);
            return sources.length ? replaced.replace(REGEX_RESTORE_PLACEHOLDER, (match, index) => sources[index]) : replaced;
        };
        var matchesBasename = (body) => {
            const index = body.indexOf(SLASH);
            return index < 0 || index === body.length - 1;
        };
        var basenameOf = (path13) => {
            const end = path13.length - 1;
            const index = path13.lastIndexOf(SLASH, path13[end] === SLASH ? end - 1 : end);
            return index < 0 ? path13 : path13.slice(index + 1);
        };
        var parentOf = (path13) => {
            if (path13.charCodeAt(0) === SLASH_CODE || path13.indexOf(DOUBLE_SLASH) >= 0) {
                const slices = path13.split(SLASH).filter(Boolean);
                slices.pop();
                return slices.length ? slices.join(SLASH) + SLASH : EMPTY;
            }
            const end = path13.length - 1;
            const cut = path13.lastIndexOf(SLASH, path13.charCodeAt(end) === SLASH_CODE ? end - 1 : end);
            return cut < 0 ? EMPTY : path13.slice(0, cut + 1);
        };
        var isString = (subject) => typeof subject === "string";
        var checkPattern = (pattern) => pattern && isString(pattern) && !REGEX_TEST_BLANK_LINE.test(pattern) && !REGEX_INVALID_TRAILING_BACKSLASH.test(pattern) && pattern.indexOf("#") !== 0;
        var splitPattern = (pattern) => pattern.split(REGEX_SPLITALL_CRLF).filter(Boolean);
        var IgnoreRule = class {
            constructor(pattern, mark, body, ignoreCase, negative, prefix) {
                this.pattern = pattern;
                this.mark = mark;
                this.negative = negative;
                define(this, "body", body);
                define(this, "ignoreCase", ignoreCase);
                define(this, "regexPrefix", prefix);
            }
            get _basenameOnly() {
                return define(this, "_basenameOnly", matchesBasename(this.body));
            }
            get regex() {
                const key = UNDERSCORE + MODE_IGNORE;
                if (this[key]) {
                    return this[key];
                }
                return this._make(MODE_IGNORE, key);
            }
            get checkRegex() {
                const key = UNDERSCORE + MODE_CHECK_IGNORE;
                if (this[key]) {
                    return this[key];
                }
                return this._make(MODE_CHECK_IGNORE, key);
            }
            _make(mode, key) {
                const str = pinWildcards(this.regexPrefix.replace(REGEX_REPLACE_TRAILING_WILDCARD, TRAILING_WILD_CARD_REPLACERS[mode]));
                const regex = this.ignoreCase ? new RegExp(str, "i") : new RegExp(str);
                return define(this, key, regex);
            }
        };
        var createRule = ({ pattern, mark }, ignoreCase) => {
            let negative = false;
            let body = pattern;
            if (body.indexOf("!") === 0) {
                negative = true;
                body = body.substr(1);
            }
            body = body.replace(REGEX_REPLACE_LEADING_EXCAPED_EXCLAMATION, "!").replace(REGEX_REPLACE_LEADING_EXCAPED_HASH, "#");
            const regexPrefix = makeRegexPrefix(body);
            return new IgnoreRule(pattern, mark, body, ignoreCase, negative, regexPrefix);
        };
        var RuleManager = class {
            constructor(ignoreCase) {
                this._ignoreCase = ignoreCase;
                this._rules = [];
                this._basenameCount = 0;
            }
            _add(pattern) {
                if (pattern && pattern[KEY_IGNORE]) {
                    this._rules = this._rules.concat(pattern._rules._rules);
                    this._basenameCount += pattern._rules._basenameCount;
                    this._added = true;
                    return;
                }
                if (isString(pattern)) {
                    pattern = {
                        pattern
                    };
                }
                if (checkPattern(pattern.pattern)) {
                    const rule = createRule(pattern, this._ignoreCase);
                    this._added = true;
                    this._rules.push(rule);
                    if (matchesBasename(rule.body)) {
                        this._basenameCount++;
                    }
                }
            }
            add(pattern) {
                this._added = false;
                makeArray(isString(pattern) ? splitPattern(pattern) : pattern).forEach(this._add, this);
                return this._added;
            }
            test(path13, checkUnignored, mode) {
                let ignored = false;
                let unignored = false;
                let matchedRule;
                const rules = this._rules;
                const { length } = rules;
                const shortcut = this._basenameCount * 2 >= length;
                const basename = shortcut ? basenameOf(path13) : path13;
                for (let index = 0; index < length; index++) {
                    const rule = rules[index];
                    const { negative } = rule;
                    const skip = unignored === negative && ignored !== unignored || negative && !ignored && !unignored && !checkUnignored;
                    if (!skip && rule[mode].test(shortcut && rule._basenameOnly ? basename : path13)) {
                        ignored = !negative;
                        unignored = negative;
                        matchedRule = negative ? UNDEFINED : rule;
                    }
                }
                const ret = {
                    ignored,
                    unignored
                };
                if (matchedRule) {
                    ret.rule = matchedRule;
                }
                return ret;
            }
        };
        var throwError = (message, Ctor) => {
            throw new Ctor(message);
        };
        var checkPath = (path13, originalPath, doThrow) => {
            if (!isString(path13)) {
                return doThrow(`path must be a string, but got \`${originalPath}\``, TypeError);
            }
            if (!path13) {
                return doThrow(`path must not be empty`, TypeError);
            }
            if (checkPath.isNotRelative(path13)) {
                const r = "`path.relative()`d";
                return doThrow(`path should be a ${r} string, but got "${originalPath}"`, RangeError);
            }
            return true;
        };
        var isNotRelative = (path13) => {
            const first = path13.charCodeAt(0);
            if (first === SLASH_CODE) {
                return true;
            }
            if (first !== DOT_CODE) {
                return false;
            }
            if (path13.length === 1) {
                return true;
            }
            const second = path13.charCodeAt(1);
            if (second === SLASH_CODE) {
                return true;
            }
            if (second !== DOT_CODE) {
                return false;
            }
            return path13.length === 2 || path13.charCodeAt(2) === SLASH_CODE;
        };
        checkPath.isNotRelative = isNotRelative;
        checkPath.convert = (p) => p;
        var Ignore2 = class {
            constructor({ ignorecase = true, ignoreCase = ignorecase, allowRelativePaths = false } = {}) {
                define(this, KEY_IGNORE, true);
                this._rules = new RuleManager(ignoreCase);
                this._strictPathCheck = !allowRelativePaths;
                this._initCache();
            }
            _initCache() {
                this._ignoreCache = Object.create(null);
                this._testCache = Object.create(null);
            }
            add(pattern) {
                if (this._rules.add(pattern)) {
                    this._initCache();
                }
                return this;
            }
            addPattern(pattern) {
                return this.add(pattern);
            }
            _test(originalPath, cache, checkUnignored) {
                const path13 = originalPath && checkPath.convert(originalPath);
                checkPath(path13, originalPath, this._strictPathCheck ? throwError : RETURN_FALSE);
                return this._t(path13, cache, checkUnignored);
            }
            checkIgnore(path13) {
                if (path13.charCodeAt(path13.length - 1) !== SLASH_CODE) {
                    return this.test(path13);
                }
                const parentPath = parentOf(path13);
                if (parentPath) {
                    const parent = this._t(parentPath, this._testCache, true);
                    if (parent.ignored) {
                        return parent;
                    }
                }
                return this._rules.test(path13, false, MODE_CHECK_IGNORE);
            }
            _t(path13, cache, checkUnignored) {
                if (path13 in cache) {
                    return cache[path13];
                }
                const parentPath = parentOf(path13);
                const parent = parentPath ? this._t(parentPath, cache, checkUnignored) : UNDEFINED;
                return cache[path13] = parent && parent.ignored ? parent : this._rules.test(path13, checkUnignored, MODE_IGNORE);
            }
            ignores(path13) {
                return this._test(path13, this._ignoreCache, false).ignored;
            }
            createFilter() {
                return (path13) => !this.ignores(path13);
            }
            filter(paths) {
                return makeArray(paths).filter(this.createFilter());
            }
            test(path13) {
                return this._test(path13, this._testCache, true);
            }
        };
        var factory = (options) => new Ignore2(options);
        var isPathValid = (path13) => checkPath(path13 && checkPath.convert(path13), path13, RETURN_FALSE);
        var setupWindows = () => {
            const makePosix = (str) => /^\\\\\?\\/.test(str) || /["<>|\u0000-\u001F]+/u.test(str) ? str : str.replace(/\\/g, "/");
            checkPath.convert = makePosix;
            const REGEX_TEST_WINDOWS_PATH_ABSOLUTE = /^[a-z]:\//i;
            checkPath.isNotRelative = (path13) => REGEX_TEST_WINDOWS_PATH_ABSOLUTE.test(path13) || isNotRelative(path13);
        };
        if (typeof process !== "undefined" && process.platform === "win32") {
            setupWindows();
        }
        module.exports = factory;
        factory.default = factory;
        module.exports.isPathValid = isPathValid;
        define(module.exports, Symbol.for("setupWindows"), setupWindows);
    }
});
var require_picocolors = __commonJS({
    "node_modules/picocolors/picocolors.js"(exports, module) {
        "use strict";
        var p = process || {};
        var argv = p.argv || [];
        var env = p.env || {};
        var isColorSupported = !(!!env.NO_COLOR || argv.includes("--no-color")) && (!!env.FORCE_COLOR || argv.includes("--color") || p.platform === "win32" || (p.stdout || {}).isTTY && env.TERM !== "dumb" || !!env.CI);
        var formatter = (open, close, replace = open) => (input) => {
            let string = "" + input, index = string.indexOf(close, open.length);
            return ~index ? open + replaceClose(string, close, replace, index) + close : open + string + close;
        };
        var replaceClose = (string, close, replace, index) => {
            let result = "", cursor = 0;
            do {
                result += string.substring(cursor, index) + replace;
                cursor = index + close.length;
                index = string.indexOf(close, cursor);
            } while (~index);
            return result + string.substring(cursor);
        };
        var createColors = (enabled = isColorSupported) => {
            let f = enabled ? formatter : () => String;
            return {
                isColorSupported: enabled,
                reset: f("\x1B[0m", "\x1B[0m"),
                bold: f("\x1B[1m", "\x1B[22m", "\x1B[22m\x1B[1m"),
                dim: f("\x1B[2m", "\x1B[22m", "\x1B[22m\x1B[2m"),
                italic: f("\x1B[3m", "\x1B[23m"),
                underline: f("\x1B[4m", "\x1B[24m"),
                inverse: f("\x1B[7m", "\x1B[27m"),
                hidden: f("\x1B[8m", "\x1B[28m"),
                strikethrough: f("\x1B[9m", "\x1B[29m"),
                black: f("\x1B[30m", "\x1B[39m"),
                red: f("\x1B[31m", "\x1B[39m"),
                green: f("\x1B[32m", "\x1B[39m"),
                yellow: f("\x1B[33m", "\x1B[39m"),
                blue: f("\x1B[34m", "\x1B[39m"),
                magenta: f("\x1B[35m", "\x1B[39m"),
                cyan: f("\x1B[36m", "\x1B[39m"),
                white: f("\x1B[37m", "\x1B[39m"),
                gray: f("\x1B[90m", "\x1B[39m"),
                bgBlack: f("\x1B[40m", "\x1B[49m"),
                bgRed: f("\x1B[41m", "\x1B[49m"),
                bgGreen: f("\x1B[42m", "\x1B[49m"),
                bgYellow: f("\x1B[43m", "\x1B[49m"),
                bgBlue: f("\x1B[44m", "\x1B[49m"),
                bgMagenta: f("\x1B[45m", "\x1B[49m"),
                bgCyan: f("\x1B[46m", "\x1B[49m"),
                bgWhite: f("\x1B[47m", "\x1B[49m"),
                blackBright: f("\x1B[90m", "\x1B[39m"),
                redBright: f("\x1B[91m", "\x1B[39m"),
                greenBright: f("\x1B[92m", "\x1B[39m"),
                yellowBright: f("\x1B[93m", "\x1B[39m"),
                blueBright: f("\x1B[94m", "\x1B[39m"),
                magentaBright: f("\x1B[95m", "\x1B[39m"),
                cyanBright: f("\x1B[96m", "\x1B[39m"),
                whiteBright: f("\x1B[97m", "\x1B[39m"),
                bgBlackBright: f("\x1B[100m", "\x1B[49m"),
                bgRedBright: f("\x1B[101m", "\x1B[49m"),
                bgGreenBright: f("\x1B[102m", "\x1B[49m"),
                bgYellowBright: f("\x1B[103m", "\x1B[49m"),
                bgBlueBright: f("\x1B[104m", "\x1B[49m"),
                bgMagentaBright: f("\x1B[105m", "\x1B[49m"),
                bgCyanBright: f("\x1B[106m", "\x1B[49m"),
                bgWhiteBright: f("\x1B[107m", "\x1B[49m")
            };
        };
        module.exports = createColors();
        module.exports.createColors = createColors;
    }
});
var import_index = __toESM(require_commander(), 1);
var { program, createCommand, createArgument, createOption, CommanderError, InvalidArgumentError, InvalidOptionArgumentError, Command, Argument, Option, Help } = import_index.default;
var VERSION = "1.1.0";
var TOOL_NAME = "Gitveil";
var REPOSITORY_URL = "https://github.com/Bortechin/gitveil";
var DEFAULT_MAX_FILE_SIZE = 5 * 1024 * 1024;
var CONFIG_FILE_NAME = "gitveil.config.json";
var BASELINE_FILE_NAME = ".gitveil-baseline.json";
var GITVEILIGNORE_FILE_NAME = ".gitveilignore";
var SEVERITY_ORDER = {
    critical: 4,
    high: 3,
    medium: 2,
    low: 1,
    info: 0
};
var DEFAULT_IGNORE_PATTERNS = [
    ".git/**",
    "node_modules/**",
    ".next/**",
    "dist/**",
    "build/**",
    "coverage/**",
    ".turbo/**",
    ".cache/**",
    ".output/**",
    "out/**",
    ".nyc_output/**",
    "package-lock.json",
    "yarn.lock",
    "pnpm-lock.yaml",
    "bun.lockb",
    "bun.lock"
];
var HOOK_MARKER_START = "# BEGIN GITVEIL HOOK";
var HOOK_MARKER_END = "# END GITVEIL HOOK";
function calculateShannonEntropy(str) {
    if (!str || str.length === 0) {
        return 0;
    }
    const frequencies = new Map();
    for (const char of str) {
        frequencies.set(char, (frequencies.get(char) || 0) + 1);
    }
    let entropy = 0;
    const len = str.length;
    for (const count of frequencies.values()) {
        const p = count / len;
        entropy -= p * Math.log2(p);
    }
    return entropy;
}
function getCharacterDiversity(str) {
    const hasUppercase = /[A-Z]/.test(str);
    const hasLowercase = /[a-z]/.test(str);
    const hasDigits = /[0-9]/.test(str);
    const hasSymbols = /[^A-Za-z0-9]/.test(str);
    const uniqueCount = new Set(str).size;
    const uniqueRatio = str.length > 0 ? uniqueCount / str.length : 0;
    return {
        hasUppercase,
        hasLowercase,
        hasDigits,
        hasSymbols,
        uniqueRatio
    };
}
function redactSecret(secret) {
    if (!secret) {
        return "";
    }
    const trimmed = secret.trim();
    const len = trimmed.length;
    if (len <= 4) {
        return "•".repeat(len);
    }
    if (len <= 8) {
        const start2 = trimmed.slice(0, 1);
        const end2 = trimmed.slice(-1);
        return `${start2}${"•".repeat(len - 2)}${end2}`;
    }
    if (len <= 16) {
        const start2 = trimmed.slice(0, 2);
        const end2 = trimmed.slice(-2);
        return `${start2}${"•".repeat(len - 4)}${end2}`;
    }
    let prefixLen = 4;
    const matchPrefix = trimmed.match(/^(sk-(?:proj-|svcacct-)?|gh[pousr]_|xox[baprs]-|rk_live_|sk_live_|AIza)/);
    if (matchPrefix && matchPrefix[0]) {
        prefixLen = Math.min(matchPrefix[0].length + 2, Math.floor(len / 3));
    }
    const suffixLen = Math.min(4, Math.floor((len - prefixLen) / 2));
    const maskedLen = Math.max(4, len - prefixLen - suffixLen);
    const start = trimmed.slice(0, prefixLen);
    const end = trimmed.slice(-suffixLen);
    return `${start}${"•".repeat(maskedLen)}${end}`;
}
function redactPath(pathStr) {
    if (!pathStr)
        return "";
    return pathStr.replace(/(C:[\\/]Users[\\/])([^\\/\s"']+)/gi, "$1••••••").replace(/([\\/]Users[\\/])([^\\/\s"']+)/gi, "$1••••••").replace(/([\\/]home[\\/])([^\\/\s"']+)/gi, "$1••••••");
}
import crypto from "node:crypto";
function computeFingerprint(ruleId, relativePath, secretSnippet, line) {
    const secretDigest = crypto.createHash("sha256").update(secretSnippet.trim()).digest("hex").slice(0, 16);
    const payload = `${ruleId}:${relativePath}:${line}:${secretDigest}`;
    return crypto.createHash("sha256").update(payload).digest("hex").slice(0, 32);
}
function calculateRiskScore(findings, staged = false) {
    if (findings.length === 0) {
        return { riskScore: 0, riskLevel: "clean" };
    }
    let criticalCount = 0;
    let highCount = 0;
    let mediumCount = 0;
    let lowCount = 0;
    for (const f of findings) {
        if (f.severity === "critical")
            criticalCount++;
        else if (f.severity === "high")
            highCount++;
        else if (f.severity === "medium")
            mediumCount++;
        else if (f.severity === "low")
            lowCount++;
    }
    let rawScore = 0;
    if (criticalCount > 0) {
        rawScore = 75 + Math.min(25, (criticalCount - 1) * 8 + highCount * 3 + mediumCount);
    }
    else if (highCount > 0) {
        rawScore = 50 + Math.min(24, (highCount - 1) * 6 + mediumCount * 2 + lowCount);
    }
    else if (mediumCount > 0) {
        rawScore = 30 + Math.min(19, (mediumCount - 1) * 4 + lowCount);
    }
    else if (lowCount > 0) {
        rawScore = 10 + Math.min(19, (lowCount - 1) * 2);
    }
    if (staged && rawScore > 0 && rawScore < 100) {
        rawScore = Math.min(100, Math.round(rawScore * 1.1));
    }
    const riskScore = Math.min(100, Math.max(0, Math.round(rawScore)));
    let riskLevel = "clean";
    if (riskScore >= 75) {
        riskLevel = "critical";
    }
    else if (riskScore >= 50) {
        riskLevel = "high";
    }
    else if (riskScore >= 30) {
        riskLevel = "moderate";
    }
    else if (riskScore >= 10) {
        riskLevel = "low";
    }
    else {
        riskLevel = "clean";
    }
    return { riskScore, riskLevel };
}
function isSeverityAtOrAbove(severity, threshold) {
    if (threshold === "never")
        return false;
    const order = {
        critical: 4,
        high: 3,
        medium: 2,
        low: 1,
        info: 0
    };
    return order[severity] >= order[threshold];
}
import path from "node:path";
function normalizePath(filePath) {
    if (!filePath)
        return "";
    return filePath.replace(/\\/g, "/");
}
function isPathInsideRoot(targetPath, rootDir) {
    const resolvedTarget = path.resolve(targetPath);
    const resolvedRoot = path.resolve(rootDir);
    const relative = path.relative(resolvedRoot, resolvedTarget);
    return !relative.startsWith("..") && !path.isAbsolute(relative);
}
function getRelativePosixPath(fullPath, rootDir) {
    const relative = path.relative(rootDir, fullPath);
    return normalizePath(relative);
}
import fs8 from "node:fs/promises";
import path10 from "node:path";
import fs from "node:fs/promises";
var SAMPLE_SIZE = 1024;
function utf16Encoding(buffer) {
    if (buffer.length < 2)
        return null;
    if (buffer[0] === 255 && buffer[1] === 254)
        return "le";
    if (buffer[0] === 254 && buffer[1] === 255)
        return "be";
    return null;
}
function isBinaryBuffer(buffer) {
    if (utf16Encoding(buffer))
        return false;
    const sample = buffer.subarray(0, SAMPLE_SIZE);
    if (sample.length === 0)
        return false;
    let nonPrintableCount = 0;
    for (const byte of sample) {
        if (byte === 0)
            return true;
        if (byte < 32 && byte !== 9 && byte !== 10 && byte !== 13 || byte === 127) {
            nonPrintableCount++;
        }
    }
    return nonPrintableCount / sample.length > 0.1;
}
function decodeText(buffer) {
    const encoding = utf16Encoding(buffer);
    if (!encoding)
        return buffer.toString("utf8");
    const body = Buffer.from(buffer.subarray(2, buffer.length - buffer.length % 2));
    return (encoding === "be" ? body.swap16() : body).toString("utf16le");
}
async function isBinaryFile(filePath) {
    let fileHandle = null;
    try {
        fileHandle = await fs.open(filePath, "r");
        const buffer = Buffer.alloc(SAMPLE_SIZE);
        const { bytesRead } = await fileHandle.read(buffer, 0, SAMPLE_SIZE, 0);
        return isBinaryBuffer(buffer.subarray(0, bytesRead));
    }
    catch {
        return false;
    }
    finally {
        await fileHandle?.close();
    }
}
import fs2 from "node:fs/promises";
async function checkSymlinkSafety(targetPath, scanRootDir) {
    try {
        const lstat = await fs2.lstat(targetPath);
        if (!lstat.isSymbolicLink()) {
            return { isSymlink: false, escapesRoot: false };
        }
        const realPath = await fs2.realpath(targetPath);
        const escapesRoot = !isPathInsideRoot(realPath, scanRootDir);
        return {
            isSymlink: true,
            escapesRoot,
            realPath
        };
    }
    catch {
        return { isSymlink: false, escapesRoot: true };
    }
}
var import_ignore = __toESM(require_ignore(), 1);
import fs3 from "node:fs/promises";
import path2 from "node:path";
async function readIgnoreFile(filePath) {
    try {
        return await fs3.readFile(filePath, "utf8");
    }
    catch {
        return "";
    }
}
async function buildStagedIgnoreFilter(rootDir, userPatterns = []) {
    return (0, import_ignore.default)().add(await readIgnoreFile(path2.join(rootDir, GITVEILIGNORE_FILE_NAME))).add(userPatterns);
}
async function buildIgnoreFilter(rootDir, userPatterns = []) {
    return (0, import_ignore.default)().add(DEFAULT_IGNORE_PATTERNS).add(await readIgnoreFile(path2.join(rootDir, ".gitignore"))).add(await readIgnoreFile(path2.join(rootDir, GITVEILIGNORE_FILE_NAME))).add(userPatterns);
}
async function walkRepository(options) {
    const rootDir = path2.resolve(options.rootDir);
    const maxFileSize = options.maxFileSize ?? DEFAULT_MAX_FILE_SIZE;
    const includeIgnored = options.includeIgnored ?? false;
    const ignoreFilter = includeIgnored ? null : await buildIgnoreFilter(rootDir, options.userIgnorePatterns);
    const scannableFiles = [];
    let filesIgnored = 0;
    let binaryFilesSkipped = 0;
    async function traverse(currentDir) {
        let entries;
        try {
            entries = await fs3.readdir(currentDir, { withFileTypes: true });
        }
        catch {
            return;
        }
        for (const entry of entries) {
            const fullPath = path2.join(currentDir, entry.name);
            const relativePath = getRelativePosixPath(fullPath, rootDir);
            if (!relativePath)
                continue;
            if (entry.name === ".git" || relativePath.startsWith(".git/")) {
                continue;
            }
            if (ignoreFilter && ignoreFilter.ignores(relativePath)) {
                filesIgnored++;
                continue;
            }
            const symlinkCheck = await checkSymlinkSafety(fullPath, rootDir);
            if (symlinkCheck.isSymlink && symlinkCheck.escapesRoot) {
                filesIgnored++;
                continue;
            }
            if (entry.isDirectory()) {
                await traverse(fullPath);
            }
            else if (entry.isFile()) {
                try {
                    const stats = await fs3.stat(fullPath);
                    if (stats.size > maxFileSize) {
                        filesIgnored++;
                        continue;
                    }
                    const isBinary = await isBinaryFile(fullPath);
                    if (isBinary) {
                        binaryFilesSkipped++;
                        continue;
                    }
                    scannableFiles.push({
                        absolutePath: fullPath,
                        relativePath,
                        fileSize: stats.size
                    });
                }
                catch {
                    continue;
                }
            }
        }
    }
    await traverse(rootDir);
    return {
        scannableFiles,
        filesIgnored,
        binaryFilesSkipped
    };
}
import { execFile } from "node:child_process";
import { promisify } from "node:util";
var execFileAsync = promisify(execFile);
var MAX_GIT_OUTPUT = 64 * 1024 * 1024;
async function isGitRepository(dir) {
    try {
        const { stdout } = await execFileAsync("git", ["rev-parse", "--is-inside-work-tree"], {
            cwd: dir
        });
        return stdout.trim() === "true";
    }
    catch {
        return false;
    }
}
async function getGitRoot(dir) {
    const { stdout } = await execFileAsync("git", ["rev-parse", "--show-toplevel"], { cwd: dir });
    return stdout.replace(/\r?\n$/, "");
}
async function getStagedFileList(gitRoot) {
    const { stdout } = await execFileAsync("git", ["diff", "--name-only", "-z", "--cached", "--ignore-submodules", "--diff-filter=ACMRT"], { cwd: gitRoot, maxBuffer: MAX_GIT_OUTPUT });
    return stdout.split("\0").filter(Boolean).map(normalizePath);
}
async function getStagedFileContent(gitRoot, relativePath) {
    try {
        const { stdout } = await execFileAsync("git", ["show", `:${normalizePath(relativePath)}`], {
            cwd: gitRoot,
            encoding: "buffer",
            maxBuffer: MAX_GIT_OUTPUT
        });
        return stdout;
    }
    catch {
        return null;
    }
}
import { execFile as execFile2 } from "node:child_process";
import fs4 from "node:fs/promises";
import path3 from "node:path";
import { promisify as promisify2 } from "node:util";
var execFileAsync2 = promisify2(execFile2);
var HOOK_BLOCK_REGEX = new RegExp(`${HOOK_MARKER_START}[\\s\\S]*?${HOOK_MARKER_END}`, "g");
var SHELL_SHEBANG_REGEX = /^#!.*\b(?:sh|bash|dash|zsh|ksh)\b/;
async function resolveGitPath(gitRoot, args) {
    const { stdout } = await execFileAsync2("git", ["rev-parse", ...args], { cwd: gitRoot });
    return path3.resolve(gitRoot, stdout.replace(/\r?\n$/, ""));
}
async function resolveHookPaths(gitRoot) {
    const commonDir = await resolveGitPath(gitRoot, ["--git-common-dir"]);
    let hooksDir = await resolveGitPath(gitRoot, ["--git-path", "hooks"]);
    if (path3.basename(hooksDir) === "_" && path3.basename(path3.dirname(hooksDir)) === ".husky") {
        hooksDir = path3.dirname(hooksDir);
    }
    if (!isPathInsideRoot(hooksDir, commonDir) && !isPathInsideRoot(hooksDir, gitRoot)) {
        throw new Error(`core.hooksPath points to a folder shared with other repositories (${hooksDir}). Unset it for this repository first.`);
    }
    return {
        hookPath: path3.join(hooksDir, "pre-commit"),
        scannerPath: path3.join(commonDir, "gitveil", "gitveil.mjs")
    };
}
function generatePreCommitHookScript(failOn = "high") {
    return `${HOOK_MARKER_START}
GITVEIL_SCANNER="$(git rev-parse --git-common-dir)/gitveil/gitveil.mjs"
if [ -f "$GITVEIL_SCANNER" ] && command -v node >/dev/null 2>&1; then
  if ! node "$GITVEIL_SCANNER" scan --staged --fail-on ${failOn}; then
    echo ""
    echo "Gitveil stopped this commit. Fix the findings above and commit again."
    exit 1
  fi
else
  echo "Gitveil is not set up on this computer, so this commit was NOT scanned."
fi
${HOOK_MARKER_END}`;
}
async function readIfExists(filePath) {
    try {
        return await fs4.readFile(filePath, "utf8");
    }
    catch (err) {
        if (err.code === "ENOENT")
            return null;
        throw err;
    }
}
function addHookBlock(existing, block) {
    if (existing.includes(HOOK_MARKER_START)) {
        return existing.replace(HOOK_BLOCK_REGEX, () => block);
    }
    const firstLine = existing.split(/\r?\n/, 1)[0];
    if (!firstLine.startsWith("#!")) {
        return `#!/bin/sh

${block}

${existing.trim()}
`;
    }
    if (!SHELL_SHEBANG_REGEX.test(firstLine)) {
        throw new Error(`The existing pre-commit hook is not a shell script (${firstLine}). Call Gitveil from that hook yourself.`);
    }
    return `${firstLine}

${block}

${existing.slice(firstLine.length).trim()}
`;
}
async function installPreCommitHook(gitRoot, options) {
    const paths = await resolveHookPaths(gitRoot);
    const block = generatePreCommitHookScript(options.failOn);
    const existing = await readIfExists(paths.hookPath);
    const content = existing === null ? `#!/bin/sh

${block}
` : addHookBlock(existing, block);
    if (path3.resolve(options.scannerSource) !== paths.scannerPath) {
        await fs4.mkdir(path3.dirname(paths.scannerPath), { recursive: true });
        await fs4.copyFile(options.scannerSource, paths.scannerPath);
    }
    await fs4.mkdir(path3.dirname(paths.hookPath), { recursive: true });
    await fs4.writeFile(paths.hookPath, content, "utf8");
    await fs4.chmod(paths.hookPath, 493);
    return { ...paths, created: existing === null, updated: existing !== null };
}
async function uninstallPreCommitHook(gitRoot) {
    const { hookPath, scannerPath } = await resolveHookPaths(gitRoot);
    await fs4.rm(scannerPath, { force: true });
    await fs4.rmdir(path3.dirname(scannerPath)).catch(() => {
    });
    const content = await readIfExists(hookPath);
    if (content === null || !content.includes(HOOK_MARKER_START)) {
        return { uninstalled: false, removedCompletely: false };
    }
    const remaining = content.replace(HOOK_BLOCK_REGEX, "").replace(/(\r?\n){3,}/g, "\n\n").trim();
    if (remaining === "" || remaining === "#!/bin/sh") {
        await fs4.unlink(hookPath);
        return { uninstalled: true, removedCompletely: true };
    }
    await fs4.writeFile(hookPath, `${remaining}
`, "utf8");
    return { uninstalled: true, removedCompletely: false };
}
import fs5 from "node:fs/promises";
import path4 from "node:path";
var VALID_THRESHOLDS = ["critical", "high", "medium", "low", "info", "never"];
function isValidThreshold(value) {
    return VALID_THRESHOLDS.includes(value);
}
var ConfigError = class extends Error {
    constructor(message) {
        super(`[Gitveil Config Error] ${message}`);
        this.name = "ConfigError";
    }
};
function validateConfig(raw) {
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
        throw new ConfigError("Config file must contain a JSON object.");
    }
    const obj = raw;
    const config = {};
    if (obj.severityThreshold !== void 0) {
        if (!isValidThreshold(obj.severityThreshold)) {
            throw new ConfigError(`Invalid severityThreshold: "${obj.severityThreshold}". Must be one of: critical, high, medium, low, info, never.`);
        }
        config.severityThreshold = obj.severityThreshold;
    }
    if (obj.maxFileSize !== void 0) {
        if (typeof obj.maxFileSize !== "number" || obj.maxFileSize <= 0) {
            throw new ConfigError("Invalid maxFileSize: must be a positive number of bytes.");
        }
        config.maxFileSize = obj.maxFileSize;
    }
    if (obj.ignore !== void 0) {
        if (!Array.isArray(obj.ignore) || !obj.ignore.every((item) => typeof item === "string")) {
            throw new ConfigError("Invalid ignore: must be an array of string glob patterns.");
        }
        config.ignore = obj.ignore;
    }
    if (obj.disabledRules !== void 0) {
        if (!Array.isArray(obj.disabledRules) || !obj.disabledRules.every((item) => typeof item === "string")) {
            throw new ConfigError("Invalid disabledRules: must be an array of rule ID strings.");
        }
        config.disabledRules = obj.disabledRules;
    }
    if (obj.allowlist !== void 0) {
        if (!Array.isArray(obj.allowlist) || !obj.allowlist.every((item) => typeof item === "string")) {
            throw new ConfigError("Invalid allowlist: must be an array of fingerprint strings.");
        }
        config.allowlist = obj.allowlist;
    }
    if (obj.includeIgnored !== void 0) {
        if (typeof obj.includeIgnored !== "boolean") {
            throw new ConfigError("Invalid includeIgnored: must be a boolean.");
        }
        config.includeIgnored = obj.includeIgnored;
    }
    return config;
}
async function loadConfig(rootDir) {
    const configPath = path4.join(rootDir, CONFIG_FILE_NAME);
    try {
        const rawContent = await fs5.readFile(configPath, "utf8");
        let parsed;
        try {
            parsed = JSON.parse(rawContent);
        }
        catch (parseErr) {
            const msg = parseErr instanceof Error ? parseErr.message : String(parseErr);
            throw new ConfigError(`Failed to parse ${CONFIG_FILE_NAME} as valid JSON: ${msg}`);
        }
        return validateConfig(parsed);
    }
    catch (err) {
        if (err instanceof ConfigError) {
            throw err;
        }
        return {};
    }
}
async function addFingerprintToConfig(rootDir, fingerprint) {
    const configPath = path4.join(rootDir, CONFIG_FILE_NAME);
    let config = {};
    try {
        config = await loadConfig(rootDir);
    }
    catch {
        config = {};
    }
    const allowlist = new Set(config.allowlist || []);
    allowlist.add(fingerprint);
    config.allowlist = Array.from(allowlist);
    await fs5.writeFile(configPath, JSON.stringify(config, null, 2) + "\n", "utf8");
}
import fs6 from "node:fs/promises";
import path5 from "node:path";
async function loadBaseline(rootDir, customBaselinePath) {
    const filePath = customBaselinePath ? path5.resolve(rootDir, customBaselinePath) : path5.join(rootDir, BASELINE_FILE_NAME);
    try {
        const raw = await fs6.readFile(filePath, "utf8");
        const data = JSON.parse(raw);
        return new Set(data.fingerprints || []);
    }
    catch {
        return new Set();
    }
}
async function saveBaseline(rootDir, findings, customBaselinePath) {
    const filePath = customBaselinePath ? path5.resolve(rootDir, customBaselinePath) : path5.join(rootDir, BASELINE_FILE_NAME);
    const fingerprints = Array.from(new Set(findings.map((f) => f.fingerprint))).sort();
    const baselineData = {
        version: VERSION,
        createdAt: (new Date()).toISOString(),
        fingerprints
    };
    await fs6.writeFile(filePath, JSON.stringify(baselineData, null, 2) + "\n", "utf8");
    return filePath;
}
var PRIVATE_KEY_REGEX = /-----BEGIN (?:[A-Z0-9_-]+ )?PRIVATE KEY-----/g;
var privateKeyRule = {
    id: "private-key",
    name: "Private Key",
    category: "private-key",
    severity: "critical",
    description: "Detected an unencrypted private cryptographic key block.",
    whyItMatters: "Private cryptographic keys grant full control over TLS certificates, SSH access, or code signing identities. If pushed to a public repository, compromise is immediate.",
    remediation: "Remove this private key from your code and repository history immediately. Revoke and rotate the associated key pair or certificate on the receiving services.",
    scan(context) {
        const candidates = [];
        context.lines.forEach((line, index) => {
            let match;
            PRIVATE_KEY_REGEX.lastIndex = 0;
            while ((match = PRIVATE_KEY_REGEX.exec(line)) !== null) {
                candidates.push({
                    ruleId: "private-key",
                    ruleName: "Private Key",
                    category: "private-key",
                    severity: "critical",
                    message: "Unencrypted private cryptographic key block detected",
                    line: index + 1,
                    column: match.index + 1,
                    rawSecret: match[0],
                    description: privateKeyRule.description,
                    remediation: privateKeyRule.remediation
                });
            }
        });
        return candidates;
    }
};
var GITHUB_TOKEN_REGEX = /\b(?:gh[pousr]_[A-Za-z0-9_]{36,255}|github_pat_[A-Za-z0-9_]{82})\b/g;
var githubTokenRule = {
    id: "github-token",
    name: "GitHub Access Token",
    category: "token",
    severity: "critical",
    description: "Detected a personal access token, fine-grained token, or OAuth token for GitHub.",
    whyItMatters: "GitHub tokens allow programmatic API access to repositories, workflows, and organizational assets according to the token scopes.",
    remediation: "Revoke the token immediately via GitHub Settings -> Developer settings -> Personal access tokens. Store credentials in environment variables or GitHub Secrets.",
    scan(context) {
        const candidates = [];
        context.lines.forEach((line, index) => {
            let match;
            GITHUB_TOKEN_REGEX.lastIndex = 0;
            while ((match = GITHUB_TOKEN_REGEX.exec(line)) !== null) {
                candidates.push({
                    ruleId: "github-token",
                    ruleName: "GitHub Access Token",
                    category: "token",
                    severity: "critical",
                    message: "Active GitHub access token detected",
                    line: index + 1,
                    column: match.index + 1,
                    rawSecret: match[0],
                    description: githubTokenRule.description,
                    remediation: githubTokenRule.remediation
                });
            }
        });
        return candidates;
    }
};
var AWS_ACCESS_KEY_REGEX = /\b((?:AKIA|AGPA|AIDA|AROA|AIPA|ANPA|ANVA|ASIA)[A-Z0-9]{16})\b/g;
var AWS_SECRET_KEY_REGEX = /(?:aws_secret_access_key|aws_sec_key|aws_secret)\s*[:=]\s*["']?([A-Za-z0-9/+=]{40})["']?/gi;
var awsCredentialsRule = {
    id: "aws-access-key",
    name: "AWS Credentials",
    category: "credential",
    severity: "high",
    description: "Detected an Amazon Web Services (AWS) Access Key ID or Secret Key.",
    whyItMatters: "AWS credentials can grant access to cloud infrastructure, databases, S3 buckets, and computing instances, potentially incurring massive costs or data exfiltration.",
    remediation: "Deactivate and delete the AWS access key in the AWS IAM console. Review AWS CloudTrail for unauthorized API calls and switch to IAM roles or AWS STS.",
    scan(context) {
        const candidates = [];
        context.lines.forEach((line, index) => {
            let match;
            AWS_ACCESS_KEY_REGEX.lastIndex = 0;
            while ((match = AWS_ACCESS_KEY_REGEX.exec(line)) !== null) {
                candidates.push({
                    ruleId: "aws-access-key",
                    ruleName: "AWS Credentials",
                    category: "credential",
                    severity: "high",
                    message: "AWS Access Key ID detected",
                    line: index + 1,
                    column: match.index + 1,
                    rawSecret: match[1],
                    description: awsCredentialsRule.description,
                    remediation: awsCredentialsRule.remediation
                });
            }
            AWS_SECRET_KEY_REGEX.lastIndex = 0;
            while ((match = AWS_SECRET_KEY_REGEX.exec(line)) !== null) {
                candidates.push({
                    ruleId: "aws-access-key",
                    ruleName: "AWS Credentials",
                    category: "credential",
                    severity: "critical",
                    message: "AWS Secret Access Key assignment detected",
                    line: index + 1,
                    column: match.index + 1,
                    rawSecret: match[1],
                    description: awsCredentialsRule.description,
                    remediation: awsCredentialsRule.remediation
                });
            }
        });
        return candidates;
    }
};
var OPENAI_KEY_REGEX = /\b(sk-(?!ant-)(?:proj-|svcacct-|admin-)?[A-Za-z0-9_-]{20,})\b/g;
var openAiRule = {
    id: "openai-api-key",
    name: "OpenAI API Key",
    category: "secret",
    severity: "high",
    description: "Detected an OpenAI API secret key.",
    whyItMatters: "An exposed OpenAI key allows unauthorized parties to make AI requests that bill directly to your organization or account.",
    remediation: "Revoke the compromised API key from the OpenAI Platform dashboard (Settings -> API Keys) and rotate all environments using it.",
    scan(context) {
        const candidates = [];
        context.lines.forEach((line, index) => {
            let match;
            OPENAI_KEY_REGEX.lastIndex = 0;
            while ((match = OPENAI_KEY_REGEX.exec(line)) !== null) {
                candidates.push({
                    ruleId: "openai-api-key",
                    ruleName: "OpenAI API Key",
                    category: "secret",
                    severity: "high",
                    message: "OpenAI API key detected",
                    line: index + 1,
                    column: match.index + 1,
                    rawSecret: match[1],
                    description: openAiRule.description,
                    remediation: openAiRule.remediation
                });
            }
        });
        return candidates;
    }
};
var ANTHROPIC_KEY_REGEX = /\b(sk-ant-api[0-9]{2}-[A-Za-z0-9_-]{80,})\b/g;
var anthropicRule = {
    id: "anthropic-api-key",
    name: "Anthropic API Key",
    category: "secret",
    severity: "high",
    description: "Detected an Anthropic Claude API key.",
    whyItMatters: "Allows direct API queries to Anthropic models billed to your Anthropic console account.",
    remediation: "Revoke the key in the Anthropic Console under API Keys and regenerate.",
    scan(context) {
        const candidates = [];
        context.lines.forEach((line, index) => {
            let match;
            ANTHROPIC_KEY_REGEX.lastIndex = 0;
            while ((match = ANTHROPIC_KEY_REGEX.exec(line)) !== null) {
                candidates.push({
                    ruleId: "anthropic-api-key",
                    ruleName: "Anthropic API Key",
                    category: "secret",
                    severity: "high",
                    message: "Anthropic API key detected",
                    line: index + 1,
                    column: match.index + 1,
                    rawSecret: match[1],
                    description: anthropicRule.description,
                    remediation: anthropicRule.remediation
                });
            }
        });
        return candidates;
    }
};
var SLACK_TOKEN_REGEX = /\b(xox[baprs]-[0-9]{10,13}-[0-9]{10,13}[a-zA-Z0-9-]*)\b/g;
var slackTokenRule = {
    id: "slack-token",
    name: "Slack Token",
    category: "token",
    severity: "high",
    description: "Detected a Slack Bot, App, or User API token.",
    whyItMatters: "Grants access to internal workspace channels, user identities, messages, and administrative operations depending on assigned scopes.",
    remediation: "Revoke the token from the Slack API app management console.",
    scan(context) {
        const candidates = [];
        context.lines.forEach((line, index) => {
            let match;
            SLACK_TOKEN_REGEX.lastIndex = 0;
            while ((match = SLACK_TOKEN_REGEX.exec(line)) !== null) {
                candidates.push({
                    ruleId: "slack-token",
                    ruleName: "Slack Token",
                    category: "token",
                    severity: "high",
                    message: "Slack API token detected",
                    line: index + 1,
                    column: match.index + 1,
                    rawSecret: match[1],
                    description: slackTokenRule.description,
                    remediation: slackTokenRule.remediation
                });
            }
        });
        return candidates;
    }
};
var STRIPE_SECRET_KEY_REGEX = /\b((?:sk|rk)_live_[0-9a-zA-Z]{24,})\b/g;
var stripeKeyRule = {
    id: "stripe-secret-key",
    name: "Stripe Live Secret Key",
    category: "secret",
    severity: "critical",
    description: "Detected a live Stripe secret or restricted API key.",
    whyItMatters: "Live Stripe keys allow executing charges, refunds, customer balance transfers, and retrieving customer banking data.",
    remediation: "Roll the compromised secret key immediately in the Stripe Dashboard (Developers -> API Keys). Audit recent transactions for fraud.",
    scan(context) {
        const candidates = [];
        context.lines.forEach((line, index) => {
            let match;
            STRIPE_SECRET_KEY_REGEX.lastIndex = 0;
            while ((match = STRIPE_SECRET_KEY_REGEX.exec(line)) !== null) {
                candidates.push({
                    ruleId: "stripe-secret-key",
                    ruleName: "Stripe Live Secret Key",
                    category: "secret",
                    severity: "critical",
                    message: "Stripe live secret key detected",
                    line: index + 1,
                    column: match.index + 1,
                    rawSecret: match[1],
                    description: stripeKeyRule.description,
                    remediation: stripeKeyRule.remediation
                });
            }
        });
        return candidates;
    }
};
var GOOGLE_API_KEY_REGEX = /\b(AIza[0-9A-Za-z_-]{35,40})\b/g;
var googleApiKeyRule = {
    id: "google-api-key",
    name: "Google API Key",
    category: "secret",
    severity: "high",
    description: "Detected a Google Cloud or Firebase API key.",
    whyItMatters: "Allows API requests to Google Cloud APIs, Maps, Firebase, or Vertex AI projects tied to the API key.",
    remediation: "Restrict or regenerate the key in the Google Cloud Console (APIs & Services -> Credentials).",
    scan(context) {
        const candidates = [];
        context.lines.forEach((line, index) => {
            let match;
            GOOGLE_API_KEY_REGEX.lastIndex = 0;
            while ((match = GOOGLE_API_KEY_REGEX.exec(line)) !== null) {
                candidates.push({
                    ruleId: "google-api-key",
                    ruleName: "Google API Key",
                    category: "secret",
                    severity: "high",
                    message: "Google API key detected",
                    line: index + 1,
                    column: match.index + 1,
                    rawSecret: match[1],
                    description: googleApiKeyRule.description,
                    remediation: googleApiKeyRule.remediation
                });
            }
        });
        return candidates;
    }
};
var JWT_REGEX = /\b(eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,})\b/g;
var jwtTokenRule = {
    id: "jwt-token",
    name: "JSON Web Token",
    category: "token",
    severity: "medium",
    description: "Detected a JSON Web Token (JWT) in source code or configuration.",
    whyItMatters: "Hardcoded JWTs may contain user claims, sensitive session tokens, or unexpired authorization grants.",
    remediation: "Remove hardcoded JWTs. Generate tokens dynamically via authentication endpoints using asymmetric verification.",
    scan(context) {
        const candidates = [];
        context.lines.forEach((line, index) => {
            let match;
            JWT_REGEX.lastIndex = 0;
            while ((match = JWT_REGEX.exec(line)) !== null) {
                candidates.push({
                    ruleId: "jwt-token",
                    ruleName: "JSON Web Token",
                    category: "token",
                    severity: "medium",
                    message: "Hardcoded JSON Web Token detected",
                    line: index + 1,
                    column: match.index + 1,
                    rawSecret: match[1],
                    description: jwtTokenRule.description,
                    remediation: jwtTokenRule.remediation
                });
            }
        });
        return candidates;
    }
};
var BEARER_TOKEN_REGEX = /\bBearer\s+([A-Za-z0-9_\-\.]{24,})\b/gi;
var genericBearerTokenRule = {
    id: "generic-bearer-token",
    name: "Generic Bearer Token",
    category: "token",
    severity: "high",
    description: "Detected a hardcoded HTTP Bearer authorization token.",
    whyItMatters: "Exposing bearer tokens grants direct authenticated API access without requiring password authentication.",
    remediation: "Inject tokens via secure environment variables or vault clients at runtime.",
    scan(context) {
        const candidates = [];
        context.lines.forEach((line, index) => {
            let match;
            BEARER_TOKEN_REGEX.lastIndex = 0;
            while ((match = BEARER_TOKEN_REGEX.exec(line)) !== null) {
                candidates.push({
                    ruleId: "generic-bearer-token",
                    ruleName: "Generic Bearer Token",
                    category: "token",
                    severity: "high",
                    message: "Hardcoded Bearer authentication token detected",
                    line: index + 1,
                    column: match.index + 1,
                    rawSecret: match[1],
                    description: genericBearerTokenRule.description,
                    remediation: genericBearerTokenRule.remediation
                });
            }
        });
        return candidates;
    }
};
var PASSWORD_ASSIGNMENT_REGEX = /(?:["']?(?:password|passwd|pwd|passphrase|db_password|db_pass|secret_key|client_secret)["']?\s*(?::|=)\s*)(["'`])([^"'`\r\n]+)\1/gi;
var BENIGN_VALUES = new Set([
    "",
    "change_me",
    "changeme",
    "your_password",
    "your-password",
    "placeholder",
    "password",
    "pass",
    "admin",
    "root",
    "secret",
    "null",
    "undefined",
    "true",
    "false",
    "dummy",
    "example",
    "test",
    "123456",
    "string",
    "none",
    "xxxxxx"
]);
var hardcodedPasswordRule = {
    id: "hardcoded-password",
    name: "Hardcoded Password or Secret Assignment",
    category: "password",
    severity: "high",
    description: "Detected a hardcoded password or credential assignment in source code.",
    whyItMatters: "Hardcoding secrets in source files compromises systems when code is committed to version control, copied across branches, or exposed in logs.",
    remediation: "Replace literal password values with runtime configuration or environment variable lookups (e.g. process.env.DB_PASSWORD).",
    scan(context) {
        const candidates = [];
        const lowerPath = context.relativePath.toLowerCase();
        if (lowerPath.endsWith(".example") || lowerPath.endsWith(".template") || lowerPath.endsWith(".sample") || lowerPath.includes("test") && lowerPath.includes("fixture")) {
            if (lowerPath.includes("clean-demo"))
                return candidates;
        }
        context.lines.forEach((line, index) => {
            if (/process\.env\./i.test(line) || /os\.environ/i.test(line) || /config\.(?:get|has)/i.test(line) || /getenv\(/i.test(line) || /env::var/i.test(line) || /System\.getenv/i.test(line)) {
                return;
            }
            PASSWORD_ASSIGNMENT_REGEX.lastIndex = 0;
            let match;
            while ((match = PASSWORD_ASSIGNMENT_REGEX.exec(line)) !== null) {
                const rawValue = match[2].trim();
                if (rawValue.length < 6) {
                    continue;
                }
                if (rawValue.startsWith("${") && rawValue.endsWith("}") || rawValue.startsWith("{{") && rawValue.endsWith("}}") || rawValue.startsWith("<") && rawValue.endsWith(">")) {
                    continue;
                }
                if (BENIGN_VALUES.has(rawValue.toLowerCase())) {
                    continue;
                }
                const quoteChar = match[1];
                const matchCol = match.index + line.slice(match.index).indexOf(quoteChar) + 2;
                candidates.push({
                    ruleId: "hardcoded-password",
                    ruleName: "Hardcoded Password or Secret Assignment",
                    category: "password",
                    severity: "high",
                    message: "Potential hardcoded password or credential assigned",
                    line: index + 1,
                    column: matchCol,
                    rawSecret: rawValue,
                    description: hardcodedPasswordRule.description,
                    remediation: hardcodedPasswordRule.remediation
                });
            }
        });
        return candidates;
    }
};
import path6 from "node:path";
var SENSITIVE_ENV_PATTERN = /^\.env(?:\.(?:local|prod|production|staging|dev|development|secret))?$/i;
var SAFE_ENV_SUFFIXES = [".example", ".sample", ".template", ".dist", ".default"];
var envFileRule = {
    id: "env-file",
    name: "Sensitive Environment File",
    category: "env",
    severity: "medium",
    description: "Detected a tracked or staged environment file containing application secrets.",
    whyItMatters: "Environment files frequently hold live database credentials, encryption salts, and 3rd-party API tokens. Committing them exposes all local configuration.",
    remediation: "Add .env and related sensitive files to .gitignore. Provide a sanitized .env.example with dummy variables for contributors.",
    scan(context) {
        const fileName = path6.basename(context.relativePath);
        for (const safeSuffix of SAFE_ENV_SUFFIXES) {
            if (fileName.toLowerCase().endsWith(safeSuffix)) {
                return [];
            }
        }
        if (SENSITIVE_ENV_PATTERN.test(fileName)) {
            return [
                {
                    ruleId: "env-file",
                    ruleName: "Sensitive Environment File",
                    category: "env",
                    severity: "medium",
                    message: `Sensitive environment configuration file detected: ${fileName}`,
                    line: 1,
                    column: 1,
                    rawSecret: fileName,
                    description: envFileRule.description,
                    remediation: envFileRule.remediation
                }
            ];
        }
        return [];
    }
};
import path7 from "node:path";
var RISKY_FILE_NAMES = new Set([
    "credentials.json",
    "service-account.json",
    "serviceaccountkey.json",
    "serviceaccount.json",
    "id_rsa",
    "id_ed25519",
    "id_ecdsa",
    "id_dsa",
    "secrets.yml",
    "secrets.yaml",
    "database.yml",
    "config.private.json",
    "master.key"
]);
var RISKY_EXTENSIONS = new Set([".key", ".pem", ".p12", ".pfx", ".pkcs12", ".keystore"]);
var credentialFileRule = {
    id: "credential-file",
    name: "Sensitive Credential or Key File",
    category: "credential",
    severity: "high",
    description: "Detected a tracked credential or private key file in the repository.",
    whyItMatters: "Credential files and keystores contain high-privilege keys, certificates, or database connection strings that should never be placed in source control.",
    remediation: "Remove this file from Git tracking immediately. Store keys in a secret management system (e.g. AWS Secrets Manager, HashiCorp Vault) or load them at runtime.",
    scan(context) {
        const fileName = path7.basename(context.relativePath).toLowerCase();
        const ext = path7.extname(context.relativePath).toLowerCase();
        if (fileName.endsWith(".example") || fileName.endsWith(".template")) {
            return [];
        }
        let isMatch = false;
        let severity = "high";
        if (RISKY_FILE_NAMES.has(fileName)) {
            isMatch = true;
            if (fileName.startsWith("id_") || fileName.endsWith(".key")) {
                severity = "critical";
            }
        }
        else if (RISKY_EXTENSIONS.has(ext)) {
            isMatch = true;
            if (ext === ".key" || ext === ".pem" || ext === ".p12") {
                severity = "critical";
            }
        }
        if (isMatch) {
            return [
                {
                    ruleId: "credential-file",
                    ruleName: "Sensitive Credential or Key File",
                    category: "credential",
                    severity,
                    message: `Sensitive credential or cryptographic file detected: ${path7.basename(context.relativePath)}`,
                    line: 1,
                    column: 1,
                    rawSecret: fileName,
                    description: credentialFileRule.description,
                    remediation: credentialFileRule.remediation
                }
            ];
        }
        return [];
    }
};
import path8 from "node:path";
var EMAIL_REGEX = /\b([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b/g;
var EXCLUDED_DOMAINS = new Set([
    "example.com",
    "example.org",
    "example.net",
    "test.com",
    "localhost",
    "domain.com",
    "sample.com",
    "w3.org",
    "schema.org",
    "github.com",
    "users.noreply.github.com",
    "noreply.github.com",
    "sentry.io",
    "npmjs.com",
    "yourdomain.com"
]);
var personalEmailRule = {
    id: "personal-email",
    name: "Personal Email Address",
    category: "personal-data",
    severity: "low",
    description: "Detected a personal email address exposed in repository source code.",
    whyItMatters: "Publishing personal email addresses in public repositories invites spam, phishing campaigns, and unsolicited reconnaissance.",
    remediation: "Replace personal email addresses with a generic contact alias (e.g. security@yourdomain.com) or remove them.",
    scan(context) {
        const candidates = [];
        const baseName = path8.basename(context.relativePath).toLowerCase();
        if (baseName.startsWith("license") || baseName.startsWith("contributing") || baseName.startsWith("changelog") || baseName.startsWith("readme") || baseName === "package.json") {
            return candidates;
        }
        context.lines.forEach((line, index) => {
            if (/copyright.*all rights reserved/i.test(line)) {
                return;
            }
            EMAIL_REGEX.lastIndex = 0;
            let match;
            while ((match = EMAIL_REGEX.exec(line)) !== null) {
                const fullEmail = match[1];
                const domain = fullEmail.split("@")[1]?.toLowerCase();
                if (domain && !EXCLUDED_DOMAINS.has(domain) && !domain.endsWith(".example")) {
                    candidates.push({
                        ruleId: "personal-email",
                        ruleName: "Personal Email Address",
                        category: "personal-data",
                        severity: "low",
                        message: "Personal or individual email address detected in source code",
                        line: index + 1,
                        column: match.index + 1,
                        rawSecret: fullEmail,
                        description: personalEmailRule.description,
                        remediation: personalEmailRule.remediation
                    });
                }
            }
        });
        return candidates;
    }
};
var LOCAL_PATH_REGEX = /(?:(?:[A-Za-z]:[\\/]+Users[\\/]+[a-zA-Z0-9._-]+|\/Users\/[a-zA-Z0-9._-]+|\/home\/[a-zA-Z0-9._-]+)[\\/][a-zA-Z0-9._\-\\/]+)/g;
var EXCLUDED_USERNAMES = new Set([
    "runner",
    "circleci",
    "travis",
    "root",
    "admin",
    "user",
    "username",
    "default",
    "github"
]);
var localPathRule = {
    id: "local-path",
    name: "Local Machine User Path",
    category: "path",
    severity: "low",
    description: "Detected a local workstation path exposing a personal operating system username.",
    whyItMatters: "Hardcoded absolute workstation paths expose individual developer usernames, filesystem hierarchy, and break cross-machine portability.",
    remediation: "Replace absolute machine paths with relative paths (e.g. path.join(__dirname, ...)) or environment variables.",
    scan(context) {
        const candidates = [];
        context.lines.forEach((line, index) => {
            LOCAL_PATH_REGEX.lastIndex = 0;
            let match;
            while ((match = LOCAL_PATH_REGEX.exec(line)) !== null) {
                const fullPath = match[0];
                const winMatch = fullPath.match(/[A-Za-z]:[\\/]+Users[\\/]+([^\\/]+)/i);
                const macMatch = fullPath.match(/\/Users\/([^\\/]+)/i);
                const linuxMatch = fullPath.match(/\/home\/([^\\/]+)/i);
                const username = (winMatch?.[1] || macMatch?.[1] || linuxMatch?.[1] || "").toLowerCase();
                if (username && !EXCLUDED_USERNAMES.has(username)) {
                    candidates.push({
                        ruleId: "local-path",
                        ruleName: "Local Machine User Path",
                        category: "path",
                        severity: "low",
                        message: "Local developer workstation directory path detected",
                        line: index + 1,
                        column: match.index + 1,
                        rawSecret: fullPath,
                        description: localPathRule.description,
                        remediation: localPathRule.remediation
                    });
                }
            }
        });
        return candidates;
    }
};
var SUSPICIOUS_ASSIGNMENT_REGEX = /(?:(?:api_?key|auth_?token|client_?secret|secret_?key|access_?token|private_?key|encryption_?key|signing_?key|secret)\s*[:=]\s*)(["'`])([^"'`\r\n]{20,128})\1/gi;
var UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
var PURE_HEX_REGEX = /^[0-9a-f]{32,64}$/i;
var highEntropySecretRule = {
    id: "high-entropy-secret",
    name: "High Entropy Secret String",
    category: "secret",
    severity: "high",
    description: "Detected a high-entropy string in an authentication or secret assignment context.",
    whyItMatters: "High entropy strings assigned to security variable names usually represent unredacted API secrets, private encryption keys, or HMAC salts.",
    remediation: "Extract this secret into an environment variable or secure secrets manager and rotate the credential.",
    scan(context) {
        const candidates = [];
        const lowerPath = context.relativePath.toLowerCase();
        if (lowerPath.endsWith(".svg") || lowerPath.endsWith(".lock") || lowerPath.endsWith(".md") || lowerPath.endsWith(".min.js") || lowerPath.endsWith(".min.css")) {
            return candidates;
        }
        context.lines.forEach((line, index) => {
            if (/process\.env\./i.test(line) || /config\./i.test(line)) {
                return;
            }
            SUSPICIOUS_ASSIGNMENT_REGEX.lastIndex = 0;
            let match;
            while ((match = SUSPICIOUS_ASSIGNMENT_REGEX.exec(line)) !== null) {
                const value = match[2];
                if (UUID_REGEX.test(value)) {
                    continue;
                }
                const entropy = calculateShannonEntropy(value);
                const diversity = getCharacterDiversity(value);
                const isHex = PURE_HEX_REGEX.test(value);
                const minEntropy = isHex ? 3.6 : 4.2;
                if (entropy >= minEntropy && diversity.uniqueRatio >= 0.45 && (diversity.hasDigits || diversity.hasSymbols) && (diversity.hasUppercase || diversity.hasLowercase)) {
                    const quoteChar = match[1];
                    const col = match.index + line.slice(match.index).indexOf(quoteChar) + 2;
                    candidates.push({
                        ruleId: "high-entropy-secret",
                        ruleName: "High Entropy Secret String",
                        category: "secret",
                        severity: "high",
                        message: `High entropy secret token detected (entropy: ${entropy.toFixed(2)})`,
                        line: index + 1,
                        column: col,
                        rawSecret: value,
                        description: highEntropySecretRule.description,
                        remediation: highEntropySecretRule.remediation
                    });
                }
            }
        });
        return candidates;
    }
};
var ALL_RULES = [
    privateKeyRule,
    githubTokenRule,
    stripeKeyRule,
    awsCredentialsRule,
    openAiRule,
    anthropicRule,
    slackTokenRule,
    googleApiKeyRule,
    genericBearerTokenRule,
    hardcodedPasswordRule,
    highEntropySecretRule,
    credentialFileRule,
    envFileRule,
    jwtTokenRule,
    personalEmailRule,
    localPathRule
];
var RuleRegistry = class {
    rulesMap = new Map();
    constructor(rules = ALL_RULES) {
        for (const rule of rules) {
            this.rulesMap.set(rule.id, rule);
        }
    }
    getAllRules() {
        return Array.from(this.rulesMap.values());
    }
    getRule(id) {
        return this.rulesMap.get(id);
    }
    getActiveRules(disabledRuleIds = []) {
        const disabledSet = new Set(disabledRuleIds);
        return this.getAllRules().filter((rule) => !disabledSet.has(rule.id));
    }
};
var defaultRuleRegistry = new RuleRegistry();
function mapSeverityToSarifLevel(severity) {
    switch (severity) {
        case "critical":
        case "high":
            return "error";
        case "medium":
            return "warning";
        case "low":
        case "info":
        default:
            return "note";
    }
}
function generateSarifReport(report) {
    const sarifRules = ALL_RULES.map((rule) => ({
        id: rule.id,
        name: rule.name,
        shortDescription: { text: rule.description },
        fullDescription: { text: `${rule.description} ${rule.whyItMatters}` },
        help: {
            text: rule.remediation,
            markdown: `**Why this matters:** ${rule.whyItMatters}

**Remediation:** ${rule.remediation}`
        },
        defaultConfiguration: {
            level: mapSeverityToSarifLevel(rule.severity)
        },
        properties: {
            category: rule.category,
            severity: rule.severity
        }
    }));
    const results = report.findings.map((f) => ({
        ruleId: f.ruleId,
        level: mapSeverityToSarifLevel(f.severity),
        message: { text: f.message },
        locations: [
            {
                physicalLocation: {
                    artifactLocation: {
                        uri: f.file,
                        uriBaseId: "%SRCROOT%"
                    },
                    region: {
                        startLine: f.line,
                        startColumn: f.column,
                        ...f.endLine ? { endLine: f.endLine } : {},
                        ...f.endColumn ? { endColumn: f.endColumn } : {}
                    }
                }
            }
        ],
        properties: {
            preview: f.preview,
            fingerprint: f.fingerprint,
            remediation: f.remediation
        }
    }));
    return {
        $schema: "https://raw.githubusercontent.com/oasis-tcs/sarif-spec/master/Schemata/sarif-schema-2.1.0.json",
        version: "2.1.0",
        runs: [
            {
                tool: {
                    driver: {
                        name: "Gitveil",
                        version: VERSION,
                        informationUri: REPOSITORY_URL,
                        rules: sarifRules
                    }
                },
                results
            }
        ]
    };
}
import fs7 from "node:fs/promises";
import path9 from "node:path";
var GENERIC_RULES = new Set(["generic-bearer-token", "hardcoded-password", "high-entropy-secret"]);
var WHOLE_FILE_RULES = new Set(["env-file", "credential-file"]);
function dropDuplicateCandidates(candidates) {
    return candidates.filter((candidate, index) => {
        if (!GENERIC_RULES.has(candidate.ruleId))
            return true;
        return !candidates.some((other, otherIndex) => other.line === candidate.line && !WHOLE_FILE_RULES.has(other.ruleId) && (!GENERIC_RULES.has(other.ruleId) || otherIndex < index) && isSeverityAtOrAbove(other.severity, candidate.severity) && (other.rawSecret.includes(candidate.rawSecret) || candidate.rawSecret.includes(other.rawSecret)));
    });
}
function createPreview(candidate) {
    if (WHOLE_FILE_RULES.has(candidate.ruleId))
        return "";
    return candidate.category === "path" ? redactPath(candidate.rawSecret) : redactSecret(candidate.rawSecret);
}
var GitveilScanner = class {
    async scan(options = {}) {
        const startTime = Date.now();
        const rawTarget = options.targetPath || ".";
        const resolvedTarget = path9.resolve(rawTarget);
        try {
            const stats = await fs7.stat(resolvedTarget);
            if (!stats.isDirectory()) {
                throw new Error(`Target path is not a directory: ${resolvedTarget}`);
            }
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            throw new Error(`Cannot access target directory: ${msg}`);
        }
        const config = await loadConfig(resolvedTarget);
        const failOn = options.failOn ?? config.severityThreshold ?? "high";
        if (!isValidThreshold(failOn)) {
            throw new Error(`Unknown severity "${failOn}". Use one of: ${VALID_THRESHOLDS.join(", ")}`);
        }
        const maxFileSize = options.maxFileSize ?? config.maxFileSize ?? DEFAULT_MAX_FILE_SIZE;
        const includeIgnored = options.includeIgnored ?? config.includeIgnored ?? false;
        const disabledRules = [
            ...options.disabledRules || [],
            ...config.disabledRules || []
        ];
        const baselineFingerprints = await loadBaseline(resolvedTarget, options.baselinePath);
        const allowlistSet = new Set(config.allowlist || []);
        let filesScanned = 0;
        let filesIgnored = 0;
        let binaryFilesSkipped = 0;
        const itemsToScan = [];
        if (options.staged) {
            const isGit = await isGitRepository(resolvedTarget);
            if (!isGit) {
                throw new Error("No Git repository found. --staged can only be used inside a Git repository.");
            }
            const gitRoot = await getGitRoot(resolvedTarget);
            const stagedFiles = await getStagedFileList(gitRoot);
            const stagedIgnore = includeIgnored ? null : await buildStagedIgnoreFilter(resolvedTarget, config.ignore);
            for (const relPath of stagedFiles) {
                const fullPath = path9.join(gitRoot, relPath);
                const relativeToTarget = path9.relative(resolvedTarget, fullPath);
                if (relativeToTarget.startsWith("..") && resolvedTarget !== gitRoot) {
                    continue;
                }
                const normalizedRel = normalizePath(path9.relative(resolvedTarget, fullPath));
                if (stagedIgnore?.ignores(normalizedRel)) {
                    filesIgnored++;
                    continue;
                }
                const buffer = await getStagedFileContent(gitRoot, relPath);
                if (buffer === null) {
                    throw new Error(`Could not read the staged version of ${relPath}.`);
                }
                if (buffer.length > maxFileSize) {
                    filesIgnored++;
                    continue;
                }
                if (isBinaryBuffer(buffer)) {
                    binaryFilesSkipped++;
                    continue;
                }
                itemsToScan.push({
                    relativePath: normalizedRel,
                    content: decodeText(buffer),
                    fileSize: buffer.length
                });
            }
        }
        else {
            const walkResult = await walkRepository({
                rootDir: resolvedTarget,
                maxFileSize,
                includeIgnored,
                userIgnorePatterns: config.ignore
            });
            filesIgnored = walkResult.filesIgnored;
            binaryFilesSkipped = walkResult.binaryFilesSkipped;
            for (const file of walkResult.scannableFiles) {
                try {
                    const content = decodeText(await fs7.readFile(file.absolutePath));
                    itemsToScan.push({
                        relativePath: file.relativePath,
                        content,
                        fileSize: file.fileSize
                    });
                }
                catch {
                }
            }
        }
        filesScanned = itemsToScan.length;
        const activeRules = defaultRuleRegistry.getActiveRules(disabledRules);
        const findings = [];
        const countsBySeverity = {
            critical: 0,
            high: 0,
            medium: 0,
            low: 0,
            info: 0
        };
        let blockingCount = 0;
        for (const item of itemsToScan) {
            const lines = item.content.split(/\r?\n/);
            const ruleContext = {
                filePath: path9.join(resolvedTarget, item.relativePath),
                relativePath: item.relativePath,
                content: item.content,
                fileSize: item.fileSize,
                lines,
                isStaged: options.staged
            };
            const candidates = activeRules.flatMap((rule) => {
                try {
                    return rule.scan(ruleContext);
                }
                catch {
                    return [];
                }
            });
            for (const candidate of dropDuplicateCandidates(candidates)) {
                const fingerprint = computeFingerprint(candidate.ruleId, item.relativePath, candidate.rawSecret, candidate.line);
                if (allowlistSet.has(fingerprint) || baselineFingerprints.has(fingerprint)) {
                    continue;
                }
                const finding = {
                    id: fingerprint.slice(0, 10),
                    ruleId: candidate.ruleId,
                    ruleName: candidate.ruleName,
                    category: candidate.category,
                    severity: candidate.severity,
                    message: candidate.message,
                    file: item.relativePath,
                    line: candidate.line,
                    column: candidate.column,
                    endLine: candidate.endLine,
                    endColumn: candidate.endColumn,
                    preview: createPreview(candidate),
                    fingerprint,
                    description: candidate.description,
                    remediation: candidate.remediation
                };
                findings.push(finding);
                countsBySeverity[finding.severity]++;
                if (isSeverityAtOrAbove(finding.severity, failOn)) {
                    blockingCount++;
                }
            }
        }
        findings.sort((a, b) => SEVERITY_ORDER[b.severity] - SEVERITY_ORDER[a.severity] || a.file.localeCompare(b.file) || a.line - b.line);
        const durationMs = Date.now() - startTime;
        const { riskScore, riskLevel } = calculateRiskScore(findings, options.staged ?? false);
        const summary = {
            filesScanned,
            filesIgnored,
            binaryFilesSkipped,
            findings: findings.length,
            countsBySeverity,
            riskScore,
            riskLevel,
            scanDurationMs: durationMs,
            stagedOnly: options.staged ?? false,
            timestamp: (new Date()).toISOString()
        };
        const report = {
            version: VERSION,
            scanner: {
                name: TOOL_NAME,
                version: VERSION
            },
            summary,
            findings
        };
        const exitCode = blockingCount > 0 ? 1 : 0;
        return {
            report,
            blockingFindingsCount: blockingCount,
            exitCode
        };
    }
};
var import_picocolors = __toESM(require_picocolors(), 1);
function formatSeverity(severity) {
    switch (severity) {
        case "critical":
            return import_picocolors.default.bold(import_picocolors.default.red("CRITICAL"));
        case "high":
            return import_picocolors.default.red("HIGH");
        case "medium":
            return import_picocolors.default.yellow("MEDIUM");
        case "low":
            return import_picocolors.default.cyan("LOW");
        case "info":
            return import_picocolors.default.dim("INFO");
    }
}
function formatRiskStatus(score) {
    if (score === 0)
        return import_picocolors.default.green("Clean (No findings)");
    if (score < 10)
        return import_picocolors.default.green("Clean (Low exposure)");
    if (score < 30)
        return import_picocolors.default.cyan("Low risk");
    if (score < 50)
        return import_picocolors.default.yellow("Moderate risk (Action recommended)");
    if (score < 75)
        return import_picocolors.default.red("High risk (Review & rotate credentials)");
    return import_picocolors.default.bold(import_picocolors.default.red("Critical risk (Immediate rotation required)"));
}
function formatTerminalReport(report, options = {}) {
    const { summary, findings } = report;
    const lines = [];
    if (options.quiet) {
        lines.push(`Gitveil: ${summary.findings} findings, Risk Score: ${summary.riskScore}/100 (${summary.riskLevel})`);
        return lines.join("\n");
    }
    lines.push(import_picocolors.default.bold(import_picocolors.default.cyan("Gitveil")));
    lines.push(import_picocolors.default.dim("Scan before you push.\n"));
    lines.push(import_picocolors.default.green(`✓ ${summary.filesScanned} files scanned`));
    if (summary.filesIgnored > 0) {
        lines.push(import_picocolors.default.dim(`✓ ${summary.filesIgnored} files ignored`));
    }
    if (summary.binaryFilesSkipped > 0) {
        lines.push(import_picocolors.default.dim(`✓ ${summary.binaryFilesSkipped} binary files skipped`));
    }
    lines.push("");
    if (findings.length === 0) {
        lines.push(import_picocolors.default.green("No findings detected."));
        lines.push("");
        lines.push(import_picocolors.default.dim("────────────────────────"));
        lines.push(`Risk Score: ${import_picocolors.default.green(`${summary.riskScore} / 100`)}`);
        lines.push(`Status: ${formatRiskStatus(summary.riskScore)}`);
        lines.push(import_picocolors.default.dim(`Completed in ${summary.scanDurationMs}ms`));
        return lines.join("\n");
    }
    lines.push(import_picocolors.default.bold("Findings"));
    lines.push("");
    for (const f of findings) {
        lines.push(`${formatSeverity(f.severity)}`);
        lines.push(`  ${import_picocolors.default.bold(f.file)}:${f.line}:${f.column}`);
        lines.push(`  ${f.message}`);
        if (f.preview) {
            lines.push(`  value: ${import_picocolors.default.yellow(f.preview)}`);
        }
        if (options.verbose) {
            lines.push(`  rule: ${import_picocolors.default.dim(f.ruleId)} [${f.category}]`);
            lines.push(`  fingerprint: ${import_picocolors.default.dim(f.fingerprint)}`);
            lines.push(`  remediation: ${import_picocolors.default.dim(f.remediation)}`);
        }
        lines.push("");
    }
    lines.push(import_picocolors.default.dim("────────────────────────"));
    lines.push("");
    const total = summary.findings;
    lines.push(`${total} finding${total === 1 ? "" : "s"}`);
    if (summary.countsBySeverity.critical > 0) {
        lines.push(import_picocolors.default.red(`${summary.countsBySeverity.critical} critical`));
    }
    if (summary.countsBySeverity.high > 0) {
        lines.push(import_picocolors.default.red(`${summary.countsBySeverity.high} high`));
    }
    if (summary.countsBySeverity.medium > 0) {
        lines.push(import_picocolors.default.yellow(`${summary.countsBySeverity.medium} medium`));
    }
    if (summary.countsBySeverity.low > 0) {
        lines.push(import_picocolors.default.cyan(`${summary.countsBySeverity.low} low`));
    }
    lines.push("");
    lines.push(`Risk Score: ${summary.riskScore} / 100`);
    lines.push(`Status: ${formatRiskStatus(summary.riskScore)}`);
    lines.push(import_picocolors.default.dim(`Completed in ${summary.scanDurationMs}ms`));
    return lines.join("\n");
}
async function handleScan(targetPath = ".", options = {}) {
    const scanner = new GitveilScanner();
    try {
        if (options.format && !["terminal", "json", "sarif"].includes(options.format)) {
            throw new Error(`Unknown format "${options.format}". Use one of: terminal, json, sarif`);
        }
        const result = await scanner.scan({
            targetPath,
            staged: options.staged,
            failOn: options.failOn,
            includeIgnored: options.includeIgnored,
            baselinePath: options.baseline,
            verbose: options.verbose
        });
        const isJsonOutput = options.json || options.format === "json";
        const isSarifOutput = options.format === "sarif";
        if (isSarifOutput && !options.output) {
            const sarif = generateSarifReport(result.report);
            process.stdout.write(JSON.stringify(sarif, null, 2) + "\n");
        }
        else if (isJsonOutput && !options.output) {
            process.stdout.write(JSON.stringify(result.report, null, 2) + "\n");
        }
        else {
            const formatted = formatTerminalReport(result.report, {
                verbose: options.verbose,
                quiet: options.quiet
            });
            console.log(formatted);
        }
        if (options.output) {
            const outputPath = path10.resolve(options.output);
            const isSarifFile = isSarifOutput || outputPath.endsWith(".sarif") || outputPath.endsWith(".sarif.json");
            let contentToWrite;
            if (isSarifFile) {
                const sarif = generateSarifReport(result.report);
                contentToWrite = JSON.stringify(sarif, null, 2);
            }
            else {
                contentToWrite = JSON.stringify(result.report, null, 2);
            }
            await fs8.writeFile(outputPath, contentToWrite + "\n", "utf8");
            if (!options.quiet && !isJsonOutput && !isSarifOutput) {
                console.log(`
Report written to: ${outputPath}`);
            }
        }
        return result.exitCode;
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error(`
Error: ${msg}
`);
        return 2;
    }
}
var import_picocolors2 = __toESM(require_picocolors(), 1);
import path11 from "node:path";
import { fileURLToPath } from "node:url";
async function handleInstall(options = {}) {
    const cwd = process.cwd();
    const failOn = options.failOn ?? "high";
    if (!isValidThreshold(failOn)) {
        console.error(import_picocolors2.default.red(`
Error: Unknown severity "${failOn}".`));
        console.error(`Use one of: ${VALID_THRESHOLDS.join(", ")}
`);
        return 2;
    }
    if (!await isGitRepository(cwd)) {
        console.error(import_picocolors2.default.red("\nError: No Git repository found."));
        console.error("Go to the folder of your project and run the same command there.\n");
        return 2;
    }
    try {
        const { hookPath, updated } = await installPreCommitHook(await getGitRoot(cwd), {
            failOn,
            scannerSource: fileURLToPath(import.meta.url)
        });
        console.log(import_picocolors2.default.bold(import_picocolors2.default.cyan("\nGitveil is on guard")));
        console.log(`Hook: ${import_picocolors2.default.dim(path11.relative(cwd, hookPath) || hookPath)}`);
        console.log(import_picocolors2.default.green(updated ? "✓ Added to your existing pre-commit hook." : "✓ Created the pre-commit hook."));
        console.log(`
Every commit is now scanned on this computer. Commits with ${import_picocolors2.default.bold(failOn)} or worse findings are stopped.
`);
        return 0;
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error(import_picocolors2.default.red(`
Failed to install pre-commit hook: ${msg}
`));
        return 2;
    }
}
var import_picocolors3 = __toESM(require_picocolors(), 1);
async function handleUninstall() {
    const cwd = process.cwd();
    const isGit = await isGitRepository(cwd);
    if (!isGit) {
        console.error(import_picocolors3.default.red("\nError: No Git repository found.\n"));
        return 2;
    }
    try {
        const gitRoot = await getGitRoot(cwd);
        const result = await uninstallPreCommitHook(gitRoot);
        if (result.uninstalled) {
            console.log(import_picocolors3.default.bold(import_picocolors3.default.cyan("\nGitveil Pre-Commit Hook Uninstalled")));
            if (result.removedCompletely) {
                console.log(import_picocolors3.default.green("✓ Successfully removed pre-commit hook file.\n"));
            }
            else {
                console.log(import_picocolors3.default.green("✓ Successfully removed Gitveil block from pre-commit hook.\n"));
            }
            return 0;
        }
        else {
            console.log(import_picocolors3.default.yellow("\nNo Gitveil pre-commit hook found in this repository.\n"));
            return 0;
        }
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error(import_picocolors3.default.red(`
Failed to uninstall pre-commit hook: ${msg}
`));
        return 2;
    }
}
var import_picocolors4 = __toESM(require_picocolors(), 1);
function handleListRules() {
    console.log(import_picocolors4.default.bold(import_picocolors4.default.cyan("\nGitveil Security Rules\n")));
    const padRule = 28;
    const padCat = 16;
    const padSev = 12;
    console.log(import_picocolors4.default.bold("RULE".padEnd(padRule) + "CATEGORY".padEnd(padCat) + "SEVERITY".padEnd(padSev) + "DESCRIPTION"));
    console.log(import_picocolors4.default.dim("─".repeat(80)));
    for (const rule of ALL_RULES) {
        const ruleCol = import_picocolors4.default.cyan(rule.id.padEnd(padRule));
        const catCol = import_picocolors4.default.dim(rule.category.padEnd(padCat));
        const sevCol = formatSeverity(rule.severity) + " ".repeat(Math.max(1, padSev - rule.severity.length));
        const desc = rule.name;
        console.log(`${ruleCol}${catCol}${sevCol}${desc}`);
    }
    console.log(import_picocolors4.default.dim(`
Total rules: ${ALL_RULES.length}`));
    console.log(`Run ${import_picocolors4.default.cyan("gitveil explain <rule-id>")} for remediation details.
`);
    return 0;
}
var import_picocolors5 = __toESM(require_picocolors(), 1);
function handleExplainRule(ruleId) {
    const rule = defaultRuleRegistry.getRule(ruleId);
    if (!rule) {
        console.error(import_picocolors5.default.red(`
Unknown rule ID: "${ruleId}"`));
        console.error(`Run ${import_picocolors5.default.cyan("gitveil rules")} to see available rule IDs.
`);
        return 1;
    }
    console.log(import_picocolors5.default.bold(import_picocolors5.default.cyan(`
Gitveil Rule: ${rule.name} (${rule.id})
`)));
    console.log(`${import_picocolors5.default.bold("Category:")}    ${rule.category}`);
    console.log(`${import_picocolors5.default.bold("Severity:")}    ${formatSeverity(rule.severity)}`);
    console.log(`${import_picocolors5.default.bold("Description:")} ${rule.description}
`);
    console.log(import_picocolors5.default.bold("Why This Matters:"));
    console.log(rule.whyItMatters + "\n");
    console.log(import_picocolors5.default.bold("Remediation:"));
    console.log(import_picocolors5.default.yellow(rule.remediation) + "\n");
    return 0;
}
var import_picocolors6 = __toESM(require_picocolors(), 1);
import path12 from "node:path";
async function handleBaseline(targetPath = ".", options = {}) {
    const resolvedTarget = path12.resolve(targetPath);
    const scanner = new GitveilScanner();
    console.log(import_picocolors6.default.cyan("\nScanning repository to generate baseline..."));
    try {
        const result = await scanner.scan({
            targetPath: resolvedTarget,
            includeIgnored: false
        });
        const baselineFilePath = await saveBaseline(resolvedTarget, result.report.findings, options.output);
        const count = result.report.findings.length;
        console.log(import_picocolors6.default.green(`
✓ Baseline generated with ${count} finding fingerprint(s).`));
        console.log(`Saved to: ${import_picocolors6.default.bold(path12.relative(process.cwd(), baselineFilePath) || baselineFilePath)}`);
        console.log(import_picocolors6.default.dim("\nSubsequent scans with this baseline will suppress existing legacy findings,\nallowing only newly introduced secrets to trigger alerts.\n"));
        return 0;
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error(import_picocolors6.default.red(`
Failed to generate baseline: ${msg}
`));
        return 2;
    }
}
var import_picocolors7 = __toESM(require_picocolors(), 1);
async function handleAllow(fingerprintOrId) {
    if (!fingerprintOrId || fingerprintOrId.trim().length < 6) {
        console.error(import_picocolors7.default.red("\nError: Please specify a valid finding ID or fingerprint to allow."));
        console.error(`Usage: ${import_picocolors7.default.cyan("gitveil allow <fingerprint>")}
`);
        return 1;
    }
    try {
        const cwd = process.cwd();
        await addFingerprintToConfig(cwd, fingerprintOrId.trim());
        console.log(import_picocolors7.default.green(`
✓ Finding "${fingerprintOrId.trim()}" added to gitveil.config.json allowlist.`));
        console.log(import_picocolors7.default.dim("Gitveil will now ignore this finding during future scans.\n"));
        return 0;
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error(import_picocolors7.default.red(`
Failed to update allowlist: ${msg}
`));
        return 2;
    }
}
function createCli() {
    const program2 = new Command();
    program2.name("gitveil").description("Gitveil — Scan before you push. Catch what shouldn't leave your machine.").version(VERSION, "-V, --version", "Output the current version of Gitveil");
    program2.command("scan [path]").description("Scan a directory or Git staged files for secrets and privacy leaks").option("-s, --staged", "Scan only files staged in the Git index (recommended for pre-commit)").option("-j, --json", "Output machine-readable JSON report to stdout").option("-o, --output <file>", "Write report to a specified file (JSON or SARIF)").option("-f, --format <format>", "Output format: terminal, json, or sarif", "terminal").option("--fail-on <severity>", "Fail exit code threshold: critical, high, medium, low, never (default: high)").option("-v, --verbose", "Display verbose finding details including fingerprints").option("-q, --quiet", "Quiet mode: print summary and exit code only").option("--include-ignored", "Include files that match .gitignore / .gitveilignore").option("--baseline <file>", "Path to custom baseline JSON file").action(async (targetPath = ".", options) => {
        const exitCode = await handleScan(targetPath, {
            staged: options.staged,
            json: options.json,
            output: options.output,
            format: options.format,
            failOn: options.failOn,
            verbose: options.verbose,
            quiet: options.quiet,
            includeIgnored: options.includeIgnored,
            baseline: options.baseline
        });
        process.exitCode = exitCode;
    });
    program2.command("install").description("Scan every commit in this repository before it is made").option("--fail-on <severity>", "Severity that stops a commit", "high").action(async (options) => {
        const exitCode = await handleInstall(options);
        process.exitCode = exitCode;
    });
    program2.command("uninstall").description("Safely remove Gitveil pre-commit hook").action(async () => {
        const exitCode = await handleUninstall();
        process.exitCode = exitCode;
    });
    program2.command("rules").description("List all available detection rules and their default severity").action(() => {
        const exitCode = handleListRules();
        process.exitCode = exitCode;
    });
    program2.command("explain <rule-id>").description("Explain a rule in depth with remediation and security context").action((ruleId) => {
        const exitCode = handleExplainRule(ruleId);
        process.exitCode = exitCode;
    });
    program2.command("baseline [path]").description("Generate .gitveil-baseline.json to suppress existing repository findings").option("-o, --output <file>", "Path to output baseline file").action(async (targetPath = ".", options) => {
        const exitCode = await handleBaseline(targetPath, options);
        process.exitCode = exitCode;
    });
    program2.command("allow <fingerprint>").description("Add a finding fingerprint to gitveil.config.json allowlist").action(async (fingerprint) => {
        const exitCode = await handleAllow(fingerprint);
        process.exitCode = exitCode;
    });
    return program2;
}
async function runCli(argv = process.argv) {
    const program2 = createCli();
    await program2.parseAsync(argv);
}
runCli().catch((err) => {
    console.error("Gitveil fatal error:", err instanceof Error ? err.message : err);
    process.exitCode = 2;
});
