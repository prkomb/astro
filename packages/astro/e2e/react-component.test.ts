import { expect } from '@playwright/test';
import { prepareTestFactory } from './shared-component-tests.ts';
import { waitForHydrate } from './test-utils.ts';

const { test, createTests } = prepareTestFactory(import.meta.url, {
	root: './fixtures/react-component/',
});

const config = {
	counterComponentFilePath: './src/components/Counter.jsx',
	componentFilePath: './src/components/JSXComponent.jsx',
};

test.describe('React components in Astro files', () => {
	createTests({
		...config,
		pageUrl: '/',
		pageSourceFilePath: './src/pages/index.astro',
	});
});

test.describe('React components in MDX files', () => {
	createTests({
		...config,
		pageUrl: '/mdx/',
		pageSourceFilePath: './src/pages/mdx.mdx',
	});
});

test.describe('dev', () => {
	test('Loads .react suffix', async ({ page, astro }) => {
		await page.goto(astro.resolveUrl('/'));

		const suffix = page.locator('#suffix');
		await waitForHydrate(page, suffix);
		expect(await suffix.textContent()).toBe('suffix toggle false');
		await suffix.click();
		expect(await suffix.textContent()).toBe('suffix toggle true');
	});
});

test.describe('React components nested in HTML elements in MDX', () => {
	test('client:load nested in div', async ({ page, astro }) => {
		await page.goto(astro.resolveUrl('/nested-in-div/'));

		const counter = page.locator('#nested-counter');
		await expect(counter, 'component is visible').toBeVisible();

		const count = counter.locator('pre');
		await expect(count, 'initial count is 0').toHaveText('0');

		await waitForHydrate(page, counter);

		const inc = counter.locator('.increment');
		await inc.click();

		await expect(count, 'count incremented by 1').toHaveText('1');
	});
});

test.describe('React client id generation', () => {
	test('react components generate unique ids', async ({ page, astro }) => {
		await page.goto(astro.resolveUrl('/'));

		const components = page.locator('.react-use-id');
		await expect(components).toHaveCount(5);
		const staticId = await components.nth(0).getAttribute('id');
		const hydratedId0 = await components.nth(1).getAttribute('id');
		const hydratedId1 = await components.nth(2).getAttribute('id');
		const clientOnlyId0 = await components.nth(3).getAttribute('id');
		const clientOnlyId1 = await components.nth(4).getAttribute('id');
		expect(staticId).not.toEqual(hydratedId0);
		expect(hydratedId0).not.toEqual(hydratedId1);
		expect(hydratedId1).not.toEqual(clientOnlyId0);
		expect(clientOnlyId0).not.toEqual(clientOnlyId1);
	});
});

test.describe('React named slots', () => {
	test('camelCases kebab-case and snake_case named slots on the client', async ({
		page,
		astro,
	}) => {
		const consoleErrors: string[] = [];
		page.on('console', (msg) => {
			if (msg.type() === 'error') {
				consoleErrors.push(msg.text());
			}
		});

		await page.goto(astro.resolveUrl('/named-slots/'));

		const clientOnly = page.locator('#client-only-slots');
		await waitForHydrate(page, clientOnly);
		await expect(clientOnly.locator('.slot-header')).toHaveText('Client-only header');
		await expect(clientOnly.locator('.slot-footer')).toHaveText('Client-only footer');
		await expect(clientOnly).toHaveAttribute('data-extra-keys', '');

		const conditional = page.locator('#conditional-slot');
		await waitForHydrate(page, conditional);
		await expect(conditional.locator('.slot-body')).toHaveText('closed');
		await conditional.locator('button').click();
		await expect(conditional.locator('.slot-body')).toHaveText('Revealed content');

		const hydrated = page.locator('#hydrated-slots');
		await waitForHydrate(page, hydrated);
		await expect(hydrated.locator('.slot-header')).toHaveText('Hydrated header');
		await expect(hydrated.locator('.slot-footer')).toHaveText('Hydrated footer');
		await expect(hydrated).toHaveAttribute('data-extra-keys', '');

		expect(consoleErrors).toEqual([]);
	});
});
