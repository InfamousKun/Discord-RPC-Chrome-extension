// Runs inside anisuge.tv's video player frame; page.js supplies the title.
// These players are also embedded on other sites; only report for anisuge.tv.
if ([...location.ancestorOrigins].at(-1) === 'https://anisuge.tv') share(() => playing('video'));
