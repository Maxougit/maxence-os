import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import Safari from '@/components/Application/Safari';
import Finder from '@/components/Application/Finder';
import { SiteDataProvider } from '@/data/SiteDataProvider';
import { getCvData } from '@/data/getCv';
import fr from '../../../messages/fr.json';
import en from '../../../messages/en.json';

const button = (name) => screen.getByRole('button', { name });

describe.each([['fr', fr], ['en', en]])('Tabloko (%s)', (locale, messages) => {
  const renderApp = (app) => render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <SiteDataProvider locale={locale} cv={getCvData(locale)}>
        {app}
      </SiteDataProvider>
    </NextIntlClientProvider>
  );

  it('shows the interactive preview for Tabloko and keeps MaxaDev in its own frame', () => {
    const openFile = jest.fn();
    const { container } = renderApp(<Safari openFile={openFile} />);
    fireEvent.click(button('Tabloko'));
    expect(container.querySelector('iframe')).toBeNull();
    expect(screen.getByRole('link', { name: messages.tabloko.play }))
      .toHaveAttribute('href', 'https://tabloko.maxadev.fr/');
    expect(screen.getByRole('link', { name: messages.tabloko.discover }))
      .toHaveAttribute('href', 'https://tabloko.maxadev.fr/decouvrir/');
    fireEvent.click(button('Dessine et devine'));
    expect(button('Dessine et devine')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByRole('img', { name: /Dessine et devine/ })).toHaveLength(2);
    fireEvent.click(button(messages.tabloko.project));
    expect(openFile).toHaveBeenCalledWith(expect.objectContaining({ slug: 'tabloko' }));
    fireEvent.click(button(messages.safari.ariaBack));
    fireEvent.click(button('MaxaDev'));
    expect(screen.getByTitle('MaxaDev')).toHaveAttribute('src', 'https://www.maxadev.fr');
  });

  it('opens the same featured project in Projects and under the Personal tag', () => {
    const openFile = jest.fn();
    renderApp(<Finder initialFolder="projects" openFile={openFile} />);
    fireEvent.doubleClick(button('Tabloko.md'));
    const sidebar = within(screen.getByRole('complementary'));
    fireEvent.click(sidebar.getByRole('button', { name: messages.finder.tagPersonal }));
    expect(screen.queryByText(/Quotes Automation/)).not.toBeInTheDocument();
    fireEvent.doubleClick(button('Tabloko.md'));
    expect(openFile).toHaveBeenCalledTimes(2);
    const file = openFile.mock.calls[0][0];
    expect(openFile.mock.calls[1][0]).toBe(file);
    expect(file.featured).toBe(true);
    expect(file.content).toContain('https://tabloko.maxadev.fr/decouvrir/');
  });
});
