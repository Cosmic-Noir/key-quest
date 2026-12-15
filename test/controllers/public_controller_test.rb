require "test_helper"

class PublicControllerTest < ActionDispatch::IntegrationTest
  test "serves the React application" do
    get "/"

    assert_response :success
    assert_select "#root"
  end
end
