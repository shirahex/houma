Rails.application.routes.draw do
  namespace :api do
    namespace :v1 do
      resource :health, only: :show, controller: :health
      resources :users, only: :create
      resource :session, only: [ :create, :destroy ]
      resource :me, only: [ :show, :update ], controller: :current_user do
        resource :password, only: :update
        resources :questions, only: :index, controller: :my_questions
      end
      resources :questions, only: [ :index, :show, :create ] do
        get :similar, on: :collection, to: "similar_questions#index"
        get :search, on: :collection, to: "searches#show"
        resources :answers, only: [ :index, :create ]
        resource :favorite, only: [ :update, :destroy ]
      end
      resources :favorites, only: :index
    end
  end

  # In development, the server of Angular gives the pages.
  if Rails.public_path.join("index.html").exist?
    get "*page", to: "pages#show", constraints: ->(request) { !request.path.start_with?("/api/") }
  end
end
