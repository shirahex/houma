import { expect, test } from '@playwright/test';

// The journey of Amine: he arrives, reads, asks, gets an answer and keeps a question.
test('a newcomer asks a question, a neighbour answers, and the question becomes a favorite', async ({
  page,
}) => {
  const run = Date.now();
  const email = `newcomer-${run}@houma.example`;
  const title = `Où trouver un plombier ce soir ? (${run})`;
  const answer = 'Demande au gardien, il en connaît un.';
  const header = page.getByRole('navigation', { name: 'Navigation principale' });

  const signOut = async () => {
    await header.getByRole('link', { name: 'Profil' }).click();
    await page.getByRole('button', { name: 'Se déconnecter' }).click();
  };
  const signIn = async (address: string, password: string) => {
    await header.getByRole('link', { name: 'Se connecter' }).click();
    await page.getByLabel('Email').fill(address);
    await page.getByLabel('Mot de passe', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Se connecter' }).click();
  };

  // The images of the map belong to OpenStreetMap. An automatic test must not use their servers.
  await page.route('https://tile.openstreetmap.org/**', (route) => route.abort());

  await test.step('look at the street, and choose a house', async () => {
    await page.goto('/');
    const secondHouse = page.locator('app-street li').nth(1).getByRole('button');
    await secondHouse.click();
    const title = await secondHouse.locator('.visually-hidden').innerText();
    await expect(page.locator('app-street .caption')).toContainText(title);
    await page.getByRole('link', { name: 'Voir les questions' }).click();
  });

  await test.step('read the nearby questions, the closest first', async () => {
    const distances = page.locator('app-distance-ruler .distance strong');
    await expect(distances).toHaveCount(20);
    const metres = (await distances.allTextContents()).map(toMetres);
    expect(metres).toEqual([...metres].sort((a, b) => a - b));
  });

  await test.step('choose a district', async () => {
    await page.getByRole('link', { name: 'Choisir mon lieu' }).click();
    await page.getByRole('button', { name: 'Gauthier' }).click();
    await expect(page.getByText('Vous êtes ici')).toBeVisible();
  });

  await test.step('search a question with half a word, with or without the optional AI service', async () => {
    await page.getByRole('searchbox').fill('pharm');
    await page.getByRole('button', { name: 'Chercher' }).click();
    await expect(page.getByRole('link', { name: /^Une pharmacie ouverte/ })).toBeVisible();
    await header.getByRole('link', { name: 'Questions' }).click();
  });

  await test.step('write a question before having an account', async () => {
    await page.getByRole('link', { name: 'Poser une question' }).click();
    await page.getByLabel('Titre').fill(title);
    await page.getByLabel('Détails').fill("L'eau coule sous l'évier.");
    await page.getByLabel('Mon quartier').check();
    await page.getByRole('button', { name: 'Publier ma question' }).click();
  });

  await test.step('sign up, and find the text again', async () => {
    await page.getByRole('link', { name: 'Créer un compte' }).click();
    // The page of sign-in also has an email. The test is faster than the change of page.
    await expect(page.getByRole('heading', { name: 'Créer un compte' })).toBeVisible();
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Mot de passe', { exact: true }).fill('a long password');
    await page.getByRole('button', { name: 'Créer mon compte' }).click();
    await expect(page.getByLabel('Titre')).toHaveValue(title);
    await page.getByRole('button', { name: 'Publier ma question' }).click();
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
    await expect(page.getByText('Portée : Mon quartier, 3 km autour du lieu.')).toBeVisible();
  });

  await test.step('sign out, and sign in again with the new account', async () => {
    await signOut();
    await signIn(email, 'a long password');
    await expect(header.getByRole('link', { name: 'Profil' })).toBeVisible();
  });

  await test.step('find the question again in "Mes questions"', async () => {
    await header.getByRole('link', { name: 'Mes favoris' }).click();
    const lists = page.getByRole('navigation', { name: 'Mes listes' });
    await lists.getByRole('link', { name: 'Mes questions' }).click();
    await expect(page.getByRole('link', { name: title })).toBeVisible();
  });

  await test.step('a neighbour signs in, answers and likes', async () => {
    await signOut();
    await signIn('salma@houma.example', 'houma-demo');

    await page.getByRole('link', { name: title }).click();
    await page.getByLabel('Votre réponse').fill(answer);
    await page.getByRole('button', { name: 'Publier ma réponse' }).click();
    await expect(page.locator('app-answer-item')).toContainText([answer]);
    await page.getByRole('button', { name: 'Ajouter aux favoris (0)' }).click();
    await expect(page.getByRole('button', { name: 'Retirer des favoris (1)' })).toBeVisible();
  });

  await test.step('remove the favorite, change her mind, and remove it again', async () => {
    const favorite = page.getByRole('listitem').filter({ hasText: title });
    await header.getByRole('link', { name: 'Mes favoris' }).click();
    await favorite.getByRole('button', { name: 'Retirer des favoris' }).click();
    await expect(favorite).toBeHidden();
    await page.getByRole('button', { name: 'Annuler' }).click();
    await expect(favorite).toBeVisible();
    await favorite.getByRole('button', { name: 'Retirer des favoris' }).click();
    await expect(favorite).toBeHidden();
  });

  await test.step('choose the night and English, and find them again on the next page', async () => {
    await header.getByRole('link', { name: 'Profil' }).click();
    await page.getByText('Nuit', { exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'dark');
    await page.locator('label').filter({ hasText: 'English' }).click();
    await expect(page.getByRole('heading', { name: 'Profile and preferences' })).toBeVisible();

    await page.goto('/autour');
    await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'dark');
    await expect(page.getByRole('link', { name: 'My favorites' })).toBeVisible();
  });
});

/** "310 m" gives 310, and "1,6 km" gives 1600. */
function toMetres(text: string): number {
  const value = Number.parseFloat(text.replace(',', '.'));
  return text.includes('km') ? value * 1_000 : value;
}
