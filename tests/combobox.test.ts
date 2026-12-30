import test from 'node:test';
import assert from 'node:assert/strict';
import { matchingChoices, resolveChoice } from '../src/lib/catalog/combobox.ts';

const options = ['Early Set', 'Later Set', 'Later Special'];
test('combobox search distinguishes drafts, exact catalog values and explicit choices', () => {
    assert.deepEqual(matchingChoices(options, ' later '), ['Later Set', 'Later Special']);
    assert.deepEqual(matchingChoices(options, ''), ['', ...options]);
    assert.deepEqual(matchingChoices(options, 'absent'), []);
    assert.deepEqual(resolveChoice(options, 'later set', 'Early Set'), { value: 'Later Set', accepted: true });
    for (const draft of ['Later', 'absent']) assert.deepEqual(resolveChoice(options, draft, 'Early Set'), { value: 'Early Set', accepted: false });
    assert.deepEqual(resolveChoice(options, 'Later', 'Early Set', 'Later Special'), { value: 'Later Special', accepted: true });
    assert.deepEqual(resolveChoice(options, '', 'Later Set'), { value: '', accepted: true });
});
test('game and condition choices retain canonical values and reject partial/unmatched drafts', () => {
    for (const [choices, canonical, draft] of [[['Pokémon', 'Pokémon Japan'], 'Pokémon Japan', 'Poké'], [['Near Mint', 'Lightly Played'], 'Near Mint', 'Near']] as const) {
        assert.deepEqual(resolveChoice(choices, canonical.toLowerCase(), ''), { value: canonical, accepted: true });
        assert.deepEqual(resolveChoice(choices, draft, canonical), { value: canonical, accepted: false });
    }
});
