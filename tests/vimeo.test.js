// Tests for utils/vimeo.js — run them with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import toVimeoEmbed from '../utils/vimeo.js';

test('a normal Vimeo link becomes a player link', () => {
    const result = toVimeoEmbed('https://vimeo.com/341833479');
    assert.equal(result, 'https://player.vimeo.com/video/341833479');
});

test('an unlisted video keeps its private hash', () => {
    const result = toVimeoEmbed('https://vimeo.com/341833479/abc123def');
    assert.equal(result, 'https://player.vimeo.com/video/341833479?h=abc123def');
});

test('a link that is already a player link is not changed', () => {
    const link = 'https://player.vimeo.com/video/341833479?h=abc123def';
    assert.equal(toVimeoEmbed(link), link);
});

test('a Vimeo channel link is converted', () => {
    const result = toVimeoEmbed('https://vimeo.com/channels/staffpicks/341833479');
    assert.equal(result, 'https://player.vimeo.com/video/341833479');
});

test('a non-Vimeo host is left unchanged', () => {
    const link = 'https://example.com/vimeo.com/341833479';
    assert.equal(toVimeoEmbed(link), link);
});

test('an oversized input is returned without regex parsing', () => {
    const link = `https://vimeo.com/${'folder/'.repeat(10000)}not-a-video`;
    assert.equal(toVimeoEmbed(link), link);
});

test('an empty field gives an empty text', () => {
    assert.equal(toVimeoEmbed(''), '');
    assert.equal(toVimeoEmbed(undefined), '');
});
