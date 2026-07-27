git reset HEAD~1
rm ./backport.sh
git cherry-pick 1ce2f7a54626086f6648d546bbe2bbed516210b8
echo 'Resolve conflicts and force push this branch.\n\nTo backport translations run: bin/i18n/merge-translations <release-branch>'
