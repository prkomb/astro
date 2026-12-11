import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { slotName } from '../dist/slot-name.js';

describe('slotName', () => {
	it('converts kebab-case and snake_case slot names to camelCase', () => {
		assert.equal(slotName('my-header'), 'myHeader');
		assert.equal(slotName('my_footer'), 'myFooter');
		assert.equal(slotName('my-long_slot-name'), 'myLongSlotName');
		assert.equal(slotName('  extra-info  '), 'extraInfo');
		assert.equal(slotName('alreadyCamel'), 'alreadyCamel');
	});
});
