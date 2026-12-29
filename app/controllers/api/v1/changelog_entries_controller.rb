module Api
  module V1
    # Changelog entries for release pipelines and other tools. POST with an external_id (e.g. the
    # release tag) updates the entry that already has it, so a pipeline can run twice.
    class ChangelogEntriesController < BaseController
      # List entries, newest first, drafts first; ?external_id= finds the entry of a release
      def index
        authorize([:api, ChangelogEntry])

        entries = ChangelogEntry.newest_first.includes(:posts)
          .limit((params[:limit] || 20).to_i.clamp(1, 100))
          .offset([params[:offset].to_i, 0].max)
        entries = entries.where(external_id: params[:external_id].to_s.strip) if params[:external_id].present?

        render json: entries.map { |entry| ChangelogEntrySerializer.call(entry) }
      end

      def show
        entry = find_entry
        authorize([:api, entry])
        render json: ChangelogEntrySerializer.call(entry)
      end

      # Create an entry (a draft unless published is true), or update the one with this external_id
      def create
        params.require(:title)
        authorize([:api, ChangelogEntry])
        save(nil)
      end

      def update
        entry = find_entry
        authorize([:api, entry])
        save(entry)
      end

      def destroy
        entry = find_entry
        authorize([:api, entry])

        entry.destroy!
        audit('changelog.delete', entry)
        render json: { id: entry.id }, status: :ok
      end

      private

        def find_entry
          ChangelogEntry.find_by(id: params[:id]) ||
            raise(ActiveRecord::RecordNotFound, "Changelog entry with id #{params[:id]} not found")
        end

        def save(entry)
          workflow = ImportChangelogEntryWorkflow.new(
            entry: entry,
            actor: current_user,
            source: 'api',
            ip: request.remote_ip,
            attributes: params.slice(:title, :body, :external_id).permit(:title, :body, :external_id).to_h,
            post_ids: params.key?(:post_ids) ? Array(params[:post_ids]) : nil,
            published: params.key?(:published) ? ActiveModel::Type::Boolean.new.cast(params[:published]) : nil
          )
          unless workflow.run
            return render json: { errors: workflow.entry.errors.full_messages }, status: :unprocessable_content
          end

          render json: ChangelogEntrySerializer.call(workflow.entry), status: workflow.created? ? :created : :ok
        end
    end
  end
end
