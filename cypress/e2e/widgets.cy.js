describe('After user signed in', () => {
	beforeEach(() => {
		cy.resetState();
		cy.viewport('macbook-16');

		// インスタンス初期セットアップ
		cy.registerUser('admin', 'pass', true);

		// ユーザー作成
		cy.registerUser('alice', 'alice1234');

		cy.login('alice', 'alice1234');
	});

	afterEach(() => {
		// テスト終了直前にページ遷移するようなテストケース(例えばアカウント作成)だと、たぶんCypressのバグでブラウザの内容が次のテストケースに引き継がれてしまう(例えばアカウントが作成し終わった段階からテストが始まる)。
		// waitを入れることでそれを防止できる
		cy.wait(1000);
	});

  it('widget edit toggle is visible', () => {
		cy.get('[data-cy-widget-edit]').should('be.visible');
  });

	it('widget select should be visible in edit mode', () => {
		cy.get('[data-cy-widget-edit]').click();
		cy.get('[data-cy-widget-select]').should('be.visible');
  });

	it('first widget should be removed', () => {
		cy.get('[data-cy-widget-edit]').click();
		cy.get('[data-cy-customize-container]:first-child [data-cy-customize-container-remove]._button').click();
		cy.get('[data-cy-customize-container]').should('have.length', 0);
	});

	function buildWidgetTest(widgetName) {
		it(`${widgetName} widget should get added`, () => {
			if (widgetName === 'aichan') {
				cy.intercept('GET', /^https:\/\/misskey-dev\.github\.io\/mascot-web\//, {
					statusCode: 200,
					headers: { 'content-type': 'text/html' },
					body: '<!doctype html><title>Mascot fixture</title>',
				});
			}
			cy.get('[data-cy-widget-edit]').click();
			cy.get('[data-cy-widget-select] select').select(widgetName, { force: true });
			cy.get('[data-cy-bg]._modalBg[data-cy-transparent]').click({ multiple: true, force: true });
			cy.get('[data-cy-widget-add]').click({ force: true });
			cy.get(`[data-cy-mkw-${widgetName}]`).should('exist');
		});
	}

	buildWidgetTest('memo');
	buildWidgetTest('notifications');
	buildWidgetTest('federation');
	buildWidgetTest('postForm');
	buildWidgetTest('serverMetric');
	buildWidgetTest('onlineUsers');
	buildWidgetTest('jobQueue');
	buildWidgetTest('aichan');
});
