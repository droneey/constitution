from pathlib import Path

import pytest

PLUGIN = Path(__file__).parents[1] / 'python' / 'test-runs-in-a-sandbox.network.py'


def test_should_refuse_a_name_lookup(pytester: pytest.Pytester) -> None:
  # Arrange
  pytester.makeconftest(PLUGIN.read_text(encoding='utf-8'))
  pytester.makepyfile(
    test_lookup="""
      import socket

      import pytest


      def test_lookup() -> None:
        with pytest.raises(ConnectionRefusedError):
          socket.getaddrinfo('example.invalid', 80)
    """,
  )

  # Act
  result = pytester.runpytest()

  # Assert
  result.assert_outcomes(passed=1)


def test_should_refuse_a_connection(pytester: pytest.Pytester) -> None:
  # Arrange
  pytester.makeconftest(PLUGIN.read_text(encoding='utf-8'))
  pytester.makepyfile(
    test_connection="""
      import socket

      import pytest


      def test_connection() -> None:
        with socket.socket() as client, pytest.raises(ConnectionRefusedError):
          client.connect(('127.0.0.1', 9))
    """,
  )

  # Act
  result = pytester.runpytest()

  # Assert
  result.assert_outcomes(passed=1)


def test_should_refuse_a_connection_that_returns_its_error_code(pytester: pytest.Pytester) -> None:
  # Arrange
  pytester.makeconftest(PLUGIN.read_text(encoding='utf-8'))
  pytester.makepyfile(
    test_connection_code="""
      import socket

      import pytest


      def test_connection_code() -> None:
        with socket.socket() as client, pytest.raises(ConnectionRefusedError):
          client.connect_ex(('127.0.0.1', 9))
    """,
  )

  # Act
  result = pytester.runpytest()

  # Assert
  result.assert_outcomes(passed=1)


def test_should_leave_the_network_to_a_spec_that_overrides_the_fixture_when_it_names_it(
  pytester: pytest.Pytester,
) -> None:
  # Arrange
  pytester.makeconftest(PLUGIN.read_text(encoding='utf-8'))
  pytester.makepyfile(
    **{
      'integration/conftest': """
        import pytest


        @pytest.fixture(autouse=True)
        def network_refused() -> None:
          return None
      """,
      'integration/test_reach': """
        import socket


        def test_reach() -> None:
          calls = [socket.getaddrinfo, socket.socket.connect, socket.socket.connect_ex]

          assert [call.__name__ for call in calls] == ['getaddrinfo', 'connect', 'connect_ex']
      """,
    },
  )

  # Act
  result = pytester.runpytest()

  # Assert
  result.assert_outcomes(passed=1)
