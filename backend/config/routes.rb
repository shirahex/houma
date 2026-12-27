Rails.application.routes.draw do
  namespace :api do
    namespace :v1 do
      resource :health, only: :show, controller: :health
      resources :users, only: :create
      resource :session, only: [ :create, :destroy ]
      resource :me, only: :show, controller: :current_user
    end
  end
end
