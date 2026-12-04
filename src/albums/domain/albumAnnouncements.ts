import {
  albumName,
  InvalidAlbum,
  type Album,
  type InvalidAlbumReason,
  type Listening,
  type NamedAlbum,
} from './album'
import type { AlbumsMerge } from './albumMerge'
import type { AlbumOrder } from './albumOrder'
import {
  listeningsInTotal,
  listeningsLastMonth,
  listeningsThisMonth,
} from './listening'
import { spokenDuration } from './duration'
import {
  listeningDurationInTotal,
  listeningDurationLastMonth,
  listeningDurationThisMonth,
  type ListeningDurations,
} from './listeningDuration'
import { spokenListeningTime } from './listeningTime'

const messagesByReason: Record<InvalidAlbumReason, string> = {
  titleMissing: 'Bitte einen Albumnamen eingeben.',
  spotifyLinkInvalid: 'Das ist kein Spotify-Link.',
  playingTimeInvalid:
    'Das ist keine gültige Spieldauer. Bitte Minuten oder Minuten:Sekunden eingeben, z. B. 42:33.',
  alreadyListed: 'Dieses Album gibt es schon.',
}

export function albumFailureMessage(error: unknown): string | null {
  if (error instanceof InvalidAlbum) return messagesByReason[error.reason]
  return null
}

export function albumsHeading(albumCount: number): string {
  return albumCount === 0 ? 'Alben' : `Alben, ${albumCount}`
}

const labelsByAlbumOrder: Record<AlbumOrder, string> = {
  alphabetical: 'Alphabetisch',
  thisMonth: 'Diesen Monat am meisten gehört',
  inTotal: 'Insgesamt am meisten gehört',
}

export function albumOrderLabel(order: AlbumOrder): string {
  return labelsByAlbumOrder[order]
}

export function albumOrderChangedAnnouncement(
  order: AlbumOrder,
  firstAlbum: NamedAlbum,
): string {
  return `Sortiert: ${albumOrderLabel(order)}. Zuerst: ${albumName(firstAlbum)}.`
}

export function albumSavedAnnouncement(album: NamedAlbum): string {
  return `${albumName(album)} gespeichert.`
}

function remainingAlbumsPhrase(remainingCount: number): string {
  if (remainingCount === 0) return 'Keine Alben mehr.'
  return remainingCount === 1
    ? 'Noch 1 Album.'
    : `Noch ${remainingCount} Alben.`
}

export function albumDeletedAnnouncement(
  album: NamedAlbum,
  remainingCount: number,
): string {
  return `${albumName(album)} gelöscht. ${remainingAlbumsPhrase(remainingCount)}`
}

export function deletionConsequence(album: Album): string {
  const lostListenings = listeningsInTotal(album)
  if (lostListenings === 0) return 'Es ist noch kein Hören erfasst.'
  return lostListenings === 1
    ? 'Damit geht auch 1 Mal Hören verloren.'
    : `Damit gehen auch ${lostListenings} Mal Hören verloren.`
}

function countWithDuration(count: number, duration: number): string {
  return `${count} Mal, ${spokenDuration(duration)}`
}

export function albumRowLabel(album: Album, now: Date): string {
  const durationThisMonth = listeningDurationThisMonth(album, now)
  const durationLastMonth = listeningDurationLastMonth(album, now)
  const durationInTotal = listeningDurationInTotal(album)
  if (
    durationThisMonth === null ||
    durationLastMonth === null ||
    durationInTotal === null
  )
    return `${albumName(album)}. Diesen Monat ${listeningsThisMonth(album, now)} Mal, letzten Monat ${listeningsLastMonth(album, now)} Mal, insgesamt ${listeningsInTotal(album)} Mal gehört.`
  return `${albumName(album)}. Diesen Monat ${countWithDuration(listeningsThisMonth(album, now), durationThisMonth)}. Letzten Monat ${countWithDuration(listeningsLastMonth(album, now), durationLastMonth)}. Insgesamt ${countWithDuration(listeningsInTotal(album), durationInTotal)}.`
}

export function listeningDurationsLabel(durations: ListeningDurations): string {
  return `Hördauer diesen Monat ${spokenDuration(durations.thisMonth)}, letzten Monat ${spokenDuration(durations.lastMonth)}, insgesamt ${spokenDuration(durations.inTotal)}.`
}

export function albumsWithoutPlayingTimeHint(count: number): string {
  return `${albumCountPhrase(count)} ohne Spieldauer`
}

export function listenedButtonLabel(album: NamedAlbum): string {
  return `${albumName(album)} gehört`
}

function bothCounts(album: Album, now: Date): string {
  return `Diesen Monat ${listeningsThisMonth(album, now)}, insgesamt ${listeningsInTotal(album)}.`
}

export function listenedAnnouncement(album: Album, now: Date): string {
  return `${albumName(album)} gehört. ${bothCounts(album, now)}`
}

export function listeningTakenBackAnnouncement(
  album: Album,
  now: Date,
): string {
  return `${albumName(album)}: Hören zurückgenommen. ${bothCounts(album, now)}`
}

export function undoListeningLabel(album: NamedAlbum): string {
  return `Rückgängig: ${albumName(album)}`
}

export function listeningsHeading(album: Album): string {
  const count = listeningsInTotal(album)
  return count === 0 ? 'Gehört' : `Gehört, ${count} Mal`
}

function listeningPhrase(listening: Listening): string {
  return `Hören vom ${spokenListeningTime(listening)}`
}

export function deleteListeningLabel(listening: Listening): string {
  return `${listeningPhrase(listening)} löschen`
}

export function deleteListeningQuestion(listening: Listening): string {
  return `${listeningPhrase(listening)} löschen?`
}

export function listeningDeletedAnnouncement(
  albumAfterDeleting: Album,
  listening: Listening,
  now: Date,
): string {
  return `${listeningPhrase(listening)} gelöscht. ${bothCounts(albumAfterDeleting, now)}`
}

export function albumsSavedAnnouncement(fileName: string): string {
  return `Daten gespeichert als ${fileName}.`
}

function albumCountPhrase(count: number): string {
  return count === 1 ? '1 Album' : `${count} Alben`
}

export function albumsLoadedAnnouncement(merge: AlbumsMerge): string {
  const changes = [
    ...(merge.addedAlbums > 0
      ? [`${albumCountPhrase(merge.addedAlbums)} neu`]
      : []),
    ...(merge.extendedAlbums > 0
      ? [`${albumCountPhrase(merge.extendedAlbums)} ergänzt`]
      : []),
  ]
  if (changes.length === 0) return 'Daten geladen. Es war nichts Neues dabei.'
  return `Daten geladen. ${changes.join(', ')}.`
}

export const unreadableAlbumsFileMessage =
  'Diese Datei enthält keine lesbaren Album-Daten. Es wurde nichts geändert.'

export type ShareResult = 'shared' | 'dismissed' | 'failed'

const announcementsByShareResult: Record<ShareResult, string> = {
  shared: 'Daten geteilt.',
  dismissed: 'Teilen abgebrochen.',
  failed: 'Teilen hat nicht geklappt.',
}

export function shareAnnouncement(result: ShareResult): string {
  return announcementsByShareResult[result]
}

export const storageFullMessage =
  'Der Speicher ist voll. Es wurde nichts geändert.'

export const unreadableCoverMessage = 'Dieses Bild konnte nicht gelesen werden.'

export const coverChosenAnnouncement = 'Cover gewählt.'

export const coverRemovedAnnouncement = 'Cover entfernt.'
