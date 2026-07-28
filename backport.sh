git reset HEAD~1
rm ./backport.sh
git cherry-pick 14681e7dcf1db85fa954fb1d93a487f9f1b78b85
echo 'Resolve conflicts and force push this branch.\n\nTo backport translations run: bin/i18n/merge-translations <release-branch>'
