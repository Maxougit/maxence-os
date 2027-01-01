import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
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

  it('loads the real public showcase frame, retains the interactive fallback, and keeps MaxaDev in its own frame', () => {
    const openFile = jest.fn();
    const { container } = renderApp(<Safari openFile={openFile} />);
    fireEvent.click(button('Tabloko'));
    const frame = container.querySelector('iframe');
    expect(frame).toHaveAttribute('src', 'https://tabloko.maxadev.fr/decouvrir/');
    expect(frame).toHaveAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox');
    expect(frame).toHaveAttribute('referrerpolicy', 'no-referrer');
    expect(frame.getAttribute('allow')).toContain("payment 'none'");
    expect(frame.getAttribute('allow')).toContain("camera 'none'");
    expect(frame).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('status')).toHaveTextContent(messages.safari.tablokoLoading);
    expect(screen.getByRole('link', { name: messages.safari.tablokoOpenExternal })).toHaveAttribute('href', 'https://tabloko.maxadev.fr/decouvrir/');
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

  it('accepts only the ready beacon from the current frame and exact origin', () => {
    const { container } = renderApp(<Safari openFile={jest.fn()} />);
    fireEvent.click(button('Tabloko'));
    const frame = container.querySelector('iframe');
    const post = (origin, source, type = 'tabloko:ready') => act(() => {
      window.dispatchEvent(new MessageEvent('message', { origin, source, data: { type } }));
    });
    fireEvent.load(frame); // load alone may fire even for a rejected frame
    expect(frame).toHaveAttribute('aria-hidden', 'true');
    post('https://malicious.test', frame.contentWindow);
    post('https://tabloko.maxadev.fr', window);
    post('https://tabloko.maxadev.fr', frame.contentWindow, 'maxadev:ready');
    expect(frame).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('button', { name: 'Dessine et devine' })).toBeVisible();
    post('https://tabloko.maxadev.fr', frame.contentWindow);
    expect(frame).toHaveAttribute('aria-hidden', 'false');
    expect(screen.queryByRole('button', { name: 'Dessine et devine' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: messages.safari.tablokoOpenExternal })).toBeVisible();
  });

  it('keeps the fallback visible after timeout and allows retry without trapping the user', () => {
    jest.useFakeTimers();
    try {
      const { container } = renderApp(<Safari openFile={jest.fn()} />);
      fireEvent.click(button('Tabloko'));
      const first = container.querySelector('iframe');
      act(() => jest.advanceTimersByTime(4501));
      expect(screen.getByRole('status')).toHaveTextContent(messages.safari.tablokoFailed);
      expect(screen.getByRole('button', { name: 'Dessine et devine' })).toBeVisible();
      fireEvent.click(button(messages.safari.frameRetry));
      const second = container.querySelector('iframe');
      expect(second).not.toBe(first);
      expect(second).toHaveAttribute('aria-hidden', 'true');
      expect(screen.getByRole('status')).toHaveTextContent(messages.safari.tablokoLoading);
      fireEvent.click(button(messages.safari.ariaBack));
      expect(container.querySelector('iframe')).toBeNull();
    } finally { jest.useRealTimers(); }
  });

  it('does not frame the game root or another Tabloko path', () => {
    const { container } = renderApp(<Safari initialUrl="https://tabloko.maxadev.fr/" openFile={jest.fn()} />);
    expect(container.querySelector('iframe')).toBeNull();
    expect(screen.getByRole('link', { name: messages.tabloko.play })).toHaveAttribute('href', 'https://tabloko.maxadev.fr/');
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
